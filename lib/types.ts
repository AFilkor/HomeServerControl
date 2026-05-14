export type BackendMode = "live" | "mock";

export type PortMapping = {
  privatePort: number;
  publicPort?: number;
  type?: string;
};

export type ContainerSummary = {
  id: string;
  name: string;
  image: string;
  status: "running" | "exited" | "paused" | "created" | "restarting" | "unknown";
  statusText: string;
  health?: string;
  ports: PortMapping[];
  uptime: string;
  createdAt: string;
  shortId: string;
  command?: string;
};

export type AlertSeverity = "info" | "warning" | "critical";

export type AlertType = "container_stopped" | "cpu_high" | "disk_high" | "restart_all" | "cleanup_images";

export type AlertRecord = {
  id: string;
  type: AlertType;
  severity: AlertSeverity;
  title: string;
  message: string;
  containerName?: string;
  createdAt: string;
  acknowledged: boolean;
};

export type ThresholdSettings = {
  cpu: number;
  disk: number;
};

export type AppSettings = {
  serverName: string;
  refreshIntervalSeconds: number;
  thresholds: ThresholdSettings;
};

export type MetricSnapshot = {
  cpu: number;
  memory: number;
  disk: number;
  uptime: string;
  loadAverage: string;
};

export type DashboardPayload = {
  mode: BackendMode;
  settings: AppSettings;
  metrics: MetricSnapshot;
  containers: ContainerSummary[];
  alerts: AlertRecord[];
  latestAlerts: AlertRecord[];
  summary: {
    total: number;
    running: number;
    stopped: number;
  };
  history: Array<{ label: string; value: number }>;
};

export type LogLine = {
  timestamp: string;
  message: string;
  level: "info" | "warn" | "error";
};

export type SessionUser = {
  username: string;
};
