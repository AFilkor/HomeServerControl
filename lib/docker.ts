import fs from "node:fs";
import os from "node:os";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import Docker from "dockerode";
import { envBoolean } from "@/lib/env";
import { clampPercent, formatDuration } from "@/lib/utils";
import { getMockLogs, getMockMetrics, mockAlerts, mockContainers } from "@/lib/mock-data";
import { loadAlerts, loadScanState, saveAlerts, saveScanState } from "@/lib/store";
import type { AlertRecord, AppSettings, ContainerSummary, DashboardPayload, LogLine, MetricSnapshot } from "@/lib/types";

const execFileAsync = promisify(execFile);
const SOCKET_PATH = "/var/run/docker.sock";

let dockerClient: Docker | null = null;
let backendModePromise: Promise<"live" | "mock"> | null = null;

function getDockerClient() {
  if (!dockerClient) {
    dockerClient = new Docker({ socketPath: SOCKET_PATH });
  }
  return dockerClient;
}

async function socketAvailable() {
  try {
    return fs.existsSync(SOCKET_PATH);
  } catch {
    return false;
  }
}

export async function getBackendMode() {
  if (envBoolean("MOCK_DOCKER", false)) return "mock";
  if (process.env.NEXT_PRIVATE_BUILD_WORKER === "1" || process.env.NEXT_PHASE === "phase-production-build") {
    return "mock";
  }
  if (!backendModePromise) {
    backendModePromise = (async () => {
      if (!(await socketAvailable())) return "mock";
      try {
        await getDockerClient().version();
        return "live";
      } catch {
        return "mock";
      }
    })();
  }
  return backendModePromise;
}

function normalizeStatus(state?: string) {
  const status = (state ?? "unknown").toLowerCase();
  if (["running", "paused", "restarting", "created", "exited"].includes(status)) {
    return status as ContainerSummary["status"];
  }
  return "unknown";
}

function parsePorts(ports?: Array<{ PrivatePort: number; PublicPort?: number; Type?: string }>) {
  if (!ports?.length) return [];
  return ports
    .filter((port) => Boolean(port.PrivatePort))
    .map((port) => ({
      privatePort: port.PrivatePort,
      publicPort: port.PublicPort || undefined,
      type: port.Type
    }));
}

function calculateUptime(startedAt?: string) {
  if (!startedAt) return "n/a";
  const started = new Date(startedAt).getTime();
  if (Number.isNaN(started)) return "n/a";
  return formatDuration(Date.now() - started);
}

async function getHostMetrics(): Promise<MetricSnapshot> {
  const cpuCount = Math.max(1, os.cpus().length);
  const loadAverage = os.loadavg();
  const cpu = clampPercent((loadAverage[0] / cpuCount) * 100);
  const memory = clampPercent(((os.totalmem() - os.freemem()) / os.totalmem()) * 100);
  const disk = await getDiskUsage();
  return {
    cpu,
    memory,
    disk,
    uptime: formatDuration(os.uptime() * 1000),
    loadAverage: loadAverage.map((value) => value.toFixed(2)).join(", ")
  };
}

async function getDiskUsage() {
  try {
    const { stdout } = await execFileAsync("df", ["-Pk", "/"]);
    const lines = stdout.trim().split("\n");
    const row = lines[1]?.trim().split(/\s+/);
    if (!row) return 0;
    const used = Number(row[2]);
    const total = Number(row[1]);
    if (!Number.isFinite(used) || !Number.isFinite(total) || total === 0) return 0;
    return clampPercent((used / total) * 100);
  } catch {
    return 0;
  }
}

async function listLiveContainers() {
  const containers = (await getDockerClient().listContainers({ all: true })) as Array<any>;
  return Promise.all(
    containers.map(async (container) => {
      const inspect = (await getDockerClient().getContainer(container.Id).inspect()) as any;
      return mapLiveContainer(container, inspect);
    })
  );
}

function mapLiveContainer(container: any, inspect: any): ContainerSummary {
  const state = normalizeStatus(container.State ?? inspect.State?.Status);
  return {
    id: container.Id,
    name: (container.Names?.[0] ?? inspect.Name ?? container.Id).replace(/^\//, ""),
    image: container.Image,
    status: state,
    statusText: container.Status ?? inspect.State?.Status ?? "unknown",
    health: inspect.State?.Health?.Status,
    ports: parsePorts(container.Ports),
    uptime: calculateUptime(inspect.State?.StartedAt),
    createdAt: inspect.Created,
    shortId: container.Id.slice(0, 12),
    command: inspect.Config?.Cmd?.join(" ")
  };
}

export async function listContainers() {
  const mode = await getBackendMode();
  if (mode === "mock") return mockContainers;
  return listLiveContainers();
}

export async function getMetrics() {
  const mode = await getBackendMode();
  return mode === "mock" ? getMockMetrics() : getHostMetrics();
}

export async function getAlerts() {
  const mode = await getBackendMode();
  return mode === "mock" ? mockAlerts : loadAlerts();
}

function createAlertId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

async function scanForAlerts(containers: ContainerSummary[], metrics: MetricSnapshot, settings: AppSettings) {
  const state = await loadScanState();
  const alerts: AlertRecord[] = [];
  const currentContainerState: Record<string, string> = {};

  for (const container of containers) {
    currentContainerState[container.id] = container.status;
    const previous = state.containers[container.id];
    if (previous === "running" && container.status !== "running") {
      alerts.push({
        id: createAlertId("container"),
        type: "container_stopped",
        severity: "warning",
        title: "Container stopped",
        message: `${container.name} changed from running to ${container.status}.`,
        containerName: container.name,
        createdAt: new Date().toISOString(),
        acknowledged: false
      });
    }
  }

  const now = Date.now();
  const lastCpuAt = state.lastHighCpuAlertAt ? Date.parse(state.lastHighCpuAlertAt) : 0;
  const lastDiskAt = state.lastHighDiskAlertAt ? Date.parse(state.lastHighDiskAlertAt) : 0;

  if (metrics.cpu >= settings.thresholds.cpu && now - lastCpuAt > 10 * 60 * 1000) {
    alerts.push({
      id: createAlertId("cpu"),
      type: "cpu_high",
      severity: "critical",
      title: "High CPU usage",
      message: `CPU is at ${metrics.cpu.toFixed(0)}%, above the configured ${settings.thresholds.cpu}% threshold.`,
      createdAt: new Date().toISOString(),
      acknowledged: false
    });
    state.lastHighCpuAlertAt = new Date().toISOString();
  }

  if (metrics.disk >= settings.thresholds.disk && now - lastDiskAt > 10 * 60 * 1000) {
    alerts.push({
      id: createAlertId("disk"),
      type: "disk_high",
      severity: "critical",
      title: "Disk usage critical",
      message: `Disk usage is at ${metrics.disk.toFixed(0)}%, above the configured ${settings.thresholds.disk}% threshold.`,
      createdAt: new Date().toISOString(),
      acknowledged: false
    });
    state.lastHighDiskAlertAt = new Date().toISOString();
  }

  state.containers = currentContainerState;
  await saveScanState(state);

  if (alerts.length) {
    const persisted = await loadAlerts();
    await saveAlerts([...alerts, ...persisted].slice(0, 100));
  }
}

export async function getDashboardPayload(settings: AppSettings): Promise<DashboardPayload> {
  const [mode, metrics, containers] = await Promise.all([
    getBackendMode(),
    getMetrics(),
    listContainers()
  ]);

  if (mode === "live") {
    await scanForAlerts(containers, metrics, settings);
  }

  const filteredAlerts = await getAlerts();
  const history = [
    { label: "Mon", value: 62 },
    { label: "Tue", value: 58 },
    { label: "Wed", value: 74 },
    { label: "Thu", value: 67 },
    { label: "Fri", value: metrics.cpu },
    { label: "Sat", value: Math.max(42, metrics.cpu - 11) },
    { label: "Sun", value: Math.max(48, metrics.cpu - 5) }
  ];

  return {
    mode,
    settings,
    metrics,
    containers,
    alerts: filteredAlerts,
    latestAlerts: filteredAlerts.slice(0, 4),
    summary: {
      total: containers.length,
      running: containers.filter((item) => item.status === "running").length,
      stopped: containers.filter((item) => item.status !== "running").length
    },
    history
  };
}

export async function getContainerLogs(containerId: string, lines = 120): Promise<LogLine[]> {
  const mode = await getBackendMode();
  if (mode === "mock") return getMockLogs(containerId);

  const container = getDockerClient().getContainer(containerId);
  const buffer = await container.logs({
    stdout: true,
    stderr: true,
    follow: false,
    tail: lines,
    timestamps: true
  });

  const text = buffer.toString("utf8").trim();
  if (!text) return [];

  return text.split("\n").map((entry, index) => {
    const [timestamp, ...rest] = entry.split(" ");
    const message = rest.join(" ");
    const level: LogLine["level"] = /error|fail|panic/i.test(message)
      ? "error"
      : /warn/i.test(message)
        ? "warn"
        : "info";
    const line: LogLine = {
      timestamp: timestamp || new Date(Date.now() - index * 1000).toISOString(),
      level,
      message
    };
    return line;
  });
}

export async function startContainer(containerId: string) {
  const mode = await getBackendMode();
  if (mode === "mock") return { ok: true, message: `Mock start requested for ${containerId}` };
  await getDockerClient().getContainer(containerId).start();
  return { ok: true, message: "Container started" };
}

export async function stopContainer(containerId: string) {
  const mode = await getBackendMode();
  if (mode === "mock") return { ok: true, message: `Mock stop requested for ${containerId}` };
  await getDockerClient().getContainer(containerId).stop();
  return { ok: true, message: "Container stopped" };
}

export async function restartContainer(containerId: string) {
  const mode = await getBackendMode();
  if (mode === "mock") return { ok: true, message: `Mock restart requested for ${containerId}` };
  await getDockerClient().getContainer(containerId).restart();
  return { ok: true, message: "Container restarted" };
}

export async function restartStoppedContainers() {
  const mode = await getBackendMode();
  if (mode === "mock") {
    return { restarted: mockContainers.filter((container) => container.status !== "running").length };
  }

  const containers = await getDockerClient().listContainers({ all: true });
  const stopped = containers.filter((container) => {
    const state = (container.State ?? container.Status ?? "").toLowerCase();
    return state !== "running" && state !== "restarting" && state !== "paused";
  });
  for (const container of stopped) {
    await getDockerClient().getContainer(container.Id).start();
  }
  return { restarted: stopped.length };
}

export async function cleanupUnusedImages() {
  const mode = await getBackendMode();
  if (mode === "mock") {
    return { reclaimed: "1.2 GB", deleted: 7 };
  }

  const result = await getDockerClient().pruneImages();
  const reclaimed = result.SpaceReclaimed ? `${(result.SpaceReclaimed / 1024 / 1024 / 1024).toFixed(1)} GB` : "0 B";
  return {
    reclaimed,
    deleted: Array.isArray(result.ImagesDeleted) ? result.ImagesDeleted.length : 0
  };
}

export async function registerActionAlert(type: "restart_all" | "cleanup_images", message: string) {
  const alert: AlertRecord = {
    id: createAlertId(type),
    type,
    severity: "info",
    title: type === "restart_all" ? "Stopped containers restarted" : "Unused images cleaned",
    message,
    createdAt: new Date().toISOString(),
    acknowledged: false
  };
  const alerts = await loadAlerts();
  await saveAlerts([alert, ...alerts].slice(0, 100));
  return alert;
}

export async function inspectContainer(containerId: string) {
  const mode = await getBackendMode();
  if (mode === "mock") {
    const container = mockContainers.find((item) => item.id === containerId || item.shortId === containerId);
    return container ?? null;
  }

  const inspect = await getDockerClient().getContainer(containerId).inspect();
  return inspect;
}
