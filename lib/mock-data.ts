import { subHours } from "date-fns";
import type { AlertRecord, AppSettings, ContainerSummary, LogLine, MetricSnapshot } from "@/lib/types";

const baseTime = Date.now();

export const mockSettings: AppSettings = {
  serverName: "Astra Home Lab",
  refreshIntervalSeconds: 5,
  thresholds: {
    cpu: 85,
    disk: 90
  }
};

export const mockContainers: ContainerSummary[] = [
  {
    id: "mock-1",
    name: "homepage",
    image: "ghcr.io/gethomepage/homepage:latest",
    status: "running",
    statusText: "Up 2 days",
    health: "healthy",
    ports: [{ privatePort: 3000, publicPort: 3000, type: "tcp" }],
    uptime: "2d 4h",
    createdAt: subHours(new Date(baseTime), 60).toISOString(),
    shortId: "mock-1",
    command: "npm start"
  },
  {
    id: "mock-2",
    name: "plex",
    image: "linuxserver/plex:latest",
    status: "running",
    statusText: "Up 7 days",
    health: "healthy",
    ports: [
      { privatePort: 32400, publicPort: 32400, type: "tcp" },
      { privatePort: 1900, publicPort: 1900, type: "udp" }
    ],
    uptime: "7d 10h",
    createdAt: subHours(new Date(baseTime), 120).toISOString(),
    shortId: "mock-2",
    command: "/init"
  },
  {
    id: "mock-3",
    name: "truenas-sync",
    image: "restic/restic:latest",
    status: "exited",
    statusText: "Exited (0) 14 minutes ago",
    ports: [{ privatePort: 8080, type: "tcp" }],
    uptime: "14m",
    createdAt: subHours(new Date(baseTime), 8).toISOString(),
    shortId: "mock-3",
    command: "backup"
  },
  {
    id: "mock-4",
    name: "vaultwarden",
    image: "vaultwarden/server:latest",
    status: "running",
    statusText: "Up 11 days",
    health: "healthy",
    ports: [{ privatePort: 80, publicPort: 8081, type: "tcp" }],
    uptime: "11d 1h",
    createdAt: subHours(new Date(baseTime), 180).toISOString(),
    shortId: "mock-4",
    command: "/start.sh"
  },
  {
    id: "mock-5",
    name: "immich-machine-learning",
    image: "ghcr.io/immich-app/immich-machine-learning:release",
    status: "running",
    statusText: "Up 18 hours",
    health: "starting",
    ports: [{ privatePort: 3003, publicPort: 3003, type: "tcp" }],
    uptime: "18h",
    createdAt: subHours(new Date(baseTime), 24).toISOString(),
    shortId: "mock-5",
    command: "python"
  }
];

export function getMockMetrics(): MetricSnapshot {
  const drift = Math.sin(Date.now() / 120000) * 6;
  return {
    cpu: 38 + drift,
    memory: 64 + drift * 0.8,
    disk: 72 + Math.sin(Date.now() / 300000) * 1.5,
    uptime: "18d 7h",
    loadAverage: "0.82, 0.74, 0.69"
  };
}

export const mockAlerts: AlertRecord[] = [
  {
    id: "alert-1",
    type: "container_stopped",
    severity: "warning",
    title: "Container stopped",
    message: "truenas-sync exited cleanly 14 minutes ago.",
    containerName: "truenas-sync",
    createdAt: new Date(baseTime - 14 * 60 * 1000).toISOString(),
    acknowledged: false
  },
  {
    id: "alert-2",
    type: "cpu_high",
    severity: "critical",
    title: "CPU spike detected",
    message: "CPU usage briefly crossed the 85% threshold on the last monitoring pass.",
    createdAt: new Date(baseTime - 42 * 60 * 1000).toISOString(),
    acknowledged: true
  }
];

export function getMockLogs(containerId: string): LogLine[] {
  const now = Date.now();
  return Array.from({ length: 80 }, (_, index) => {
    const timestamp = new Date(now - (80 - index) * 6500).toISOString();
    const level: LogLine["level"] = index % 13 === 0 ? "warn" : index % 21 === 0 ? "error" : "info";
    return {
      timestamp,
      level,
      message: `[${containerId}] ${level.toUpperCase()} :: heartbeat ${index + 1} OK`
    };
  });
}
