import fs from "node:fs/promises";
import path from "node:path";
import { env, envNumber } from "@/lib/env";
import type { AlertRecord, AppSettings } from "@/lib/types";

type ScanState = {
  containers: Record<string, string>;
  lastHighCpuAlertAt?: string;
  lastHighDiskAlertAt?: string;
};

const defaultSettings: AppSettings = {
  serverName: env("SERVER_NAME", "Home Server"),
  refreshIntervalSeconds: envNumber("REFRESH_INTERVAL_SECONDS", 5),
  thresholds: {
    cpu: envNumber("ALERT_CPU_THRESHOLD", 85),
    disk: envNumber("ALERT_DISK_THRESHOLD", 90)
  }
};

function dataDir() {
  return env("DATA_DIR", path.join(process.cwd(), "data"));
}

async function ensureDir() {
  await fs.mkdir(dataDir(), { recursive: true });
}

async function readJson<T>(fileName: string, fallback: T) {
  try {
    await ensureDir();
    const raw = await fs.readFile(path.join(dataDir(), fileName), "utf8");
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

async function writeJson<T>(fileName: string, value: T) {
  await ensureDir();
  await fs.writeFile(path.join(dataDir(), fileName), `${JSON.stringify(value, null, 2)}\n`, "utf8");
}

export async function loadSettings() {
  return readJson<AppSettings>("settings.json", defaultSettings);
}

export async function saveSettings(settings: AppSettings) {
  await writeJson("settings.json", settings);
  return settings;
}

export async function loadAlerts() {
  return readJson<AlertRecord[]>("alerts.json", []);
}

export async function saveAlerts(alerts: AlertRecord[]) {
  await writeJson("alerts.json", alerts.slice(0, 100));
  return alerts;
}

export async function loadScanState() {
  return readJson<ScanState>("state.json", { containers: {} });
}

export async function saveScanState(state: ScanState) {
  await writeJson("state.json", state);
  return state;
}

export function getDefaultSettings() {
  return structuredClone(defaultSettings);
}
