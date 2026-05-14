"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useState, type ComponentType } from "react";
import Link from "next/link";
import { Activity, ArrowUpRight, CirclePlay, Cpu, Database, RefreshCw, Server, TriangleAlert } from "lucide-react";
import { Card, CardContent, CardHeader, CardSubtitle, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn, formatDateTime, formatPercent } from "@/lib/utils";
import type { AlertRecord, DashboardPayload } from "@/lib/types";
const DashboardCharts = dynamic(() => import("@/components/dashboard/dashboard-charts").then((module) => module.DashboardCharts), {
  ssr: false
});

export function DashboardClient({ initialData }: { initialData: DashboardPayload }) {
  const [data, setData] = useState(initialData);
  const [loading, setLoading] = useState(false);

  async function refresh() {
    setLoading(true);
    try {
      const response = await fetch("/api/dashboard", { cache: "no-store" });
      if (response.ok) {
        const next = (await response.json()) as DashboardPayload;
        setData(next);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const interval = setInterval(refresh, data.settings.refreshIntervalSeconds * 1000);
    return () => clearInterval(interval);
  }, [data.settings.refreshIntervalSeconds]);

  const pieData = useMemo(
    () => [
      { name: "Running", value: data.summary.running },
      { name: "Stopped", value: data.summary.stopped }
    ],
    [data.summary.running, data.summary.stopped]
  );

  return (
    <div className="space-y-6 animate-fadeUp">
      <section className="grid gap-4 xl:grid-cols-[1.5fr_1fr]">
        <div className="glass-panel rounded-3xl p-6 md:p-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-xs uppercase tracking-[0.24em] text-cyan-100">
                <Activity className="h-3.5 w-3.5" />
                Live system overview
              </div>
              <h2 className="mt-4 text-3xl font-semibold text-white md:text-4xl">{data.settings.serverName}</h2>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">
                Clean, responsive, and self-hostable. Designed to feel like a polished SaaS admin console while staying solo-project simple.
              </p>
            </div>
            <Button variant="secondary" onClick={refresh} disabled={loading}>
              <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
              Refresh
            </Button>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <MetricCard label="CPU usage" value={formatPercent(data.metrics.cpu)} icon={Cpu} trend={data.metrics.cpu > data.settings.thresholds.cpu ? "warning" : "success"} />
            <MetricCard label="RAM usage" value={formatPercent(data.metrics.memory)} icon={Database} trend="info" />
            <MetricCard label="Disk usage" value={formatPercent(data.metrics.disk)} icon={Server} trend={data.metrics.disk > data.settings.thresholds.disk ? "warning" : "success"} />
            <MetricCard label="Uptime" value={data.metrics.uptime} icon={CirclePlay} trend="info" />
          </div>
        </div>

        <DashboardCharts pieData={pieData} history={data.history} />
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.4fr_0.9fr]">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-3">
              <div>
                <CardTitle>Container fleet</CardTitle>
                <CardSubtitle>{data.summary.total} containers discovered, {data.summary.running} running</CardSubtitle>
              </div>
              <Badge variant={data.mode === "live" ? "success" : "warning"}>{data.mode === "live" ? "Docker live mode" : "Mock demo mode"}</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {data.containers.map((container) => (
                <div key={container.id} className="rounded-2xl border border-white/8 bg-black/20 p-4 transition hover:border-white/12 hover:bg-white/5">
                  <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate font-medium text-white">{container.name}</p>
                        <Badge variant={statusVariant(container.status)}>{container.status}</Badge>
                        {container.health ? <Badge variant="info">{container.health}</Badge> : null}
                      </div>
                      <p className="mt-1 truncate text-sm text-slate-400">{container.image}</p>
                      <div className="mt-2 flex flex-wrap gap-2 text-xs text-slate-500">
                        <span>Uptime {container.uptime}</span>
                        <span>•</span>
                        <span>{container.statusText}</span>
                        <span>•</span>
                        <span>Created {formatDateTime(container.createdAt)}</span>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/logs/${container.id}`}
                        className="inline-flex items-center justify-center rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-white/10"
                      >
                        Logs
                      </Link>
                      <ActionButton id={container.id} action="start" status={container.status} onDone={refresh} />
                      <ActionButton id={container.id} action="stop" status={container.status} onDone={refresh} />
                      <ActionButton id={container.id} action="restart" status={container.status} onDone={refresh} />
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {container.ports.length ? (
                      container.ports.map((port) => (
                        <Badge key={`${port.privatePort}-${port.publicPort ?? "x"}`} variant="neutral">
                          {port.publicPort ? `${port.publicPort}:${port.privatePort}` : `:${port.privatePort}`} {port.type ?? "tcp"}
                        </Badge>
                      ))
                    ) : (
                      <Badge variant="neutral">No mapped ports</Badge>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <QuickActions onRefresh={refresh} />
          <AlertsPanel alerts={data.latestAlerts} />
          <Card>
            <CardHeader>
              <CardTitle>Load breakdown</CardTitle>
              <CardSubtitle>Quick snapshot for the home-server operator view</CardSubtitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <MiniMetric label="Running containers" value={`${data.summary.running}`} />
              <MiniMetric label="Stopped containers" value={`${data.summary.stopped}`} />
              <MiniMetric label="Load average" value={data.metrics.loadAverage} />
              <MiniMetric label="Refresh interval" value={`${data.settings.refreshIntervalSeconds}s`} />
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}

function MetricCard({
  label,
  value,
  icon: Icon,
  trend
}: {
  label: string;
  value: string;
  icon: ComponentType<{ className?: string }>;
  trend: "warning" | "success" | "info";
}) {
  return (
    <Card className="overflow-hidden">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm text-slate-400">{label}</p>
            <p className="mt-2 text-3xl font-semibold tracking-tight text-white">{value}</p>
          </div>
          <div
            className={cn(
              "flex h-11 w-11 items-center justify-center rounded-2xl border",
              trend === "warning"
                ? "border-amber-400/20 bg-amber-400/10 text-amber-100"
                : trend === "success"
                  ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-100"
                  : "border-cyan-400/20 bg-cyan-400/10 text-cyan-100"
            )}
          >
            <Icon className="h-5 w-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function MiniMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-white/8 bg-black/20 px-4 py-3">
      <span className="text-sm text-slate-400">{label}</span>
      <span className="text-sm font-medium text-white">{value}</span>
    </div>
  );
}

function statusVariant(status: string) {
  if (status === "running") return "success";
  if (status === "exited" || status === "paused") return "warning";
  return "neutral";
}

function ActionButton({
  id,
  action,
  status,
  onDone
}: {
  id: string;
  action: "start" | "stop" | "restart";
  status: string;
  onDone: () => Promise<void>;
}) {
  const [pending, setPending] = useState(false);
  const disabled = (action === "start" && status === "running") || (action === "stop" && status !== "running") || pending;

  return (
    <Button
      variant={action === "stop" ? "danger" : "secondary"}
      disabled={disabled}
      onClick={async () => {
        setPending(true);
        try {
          await fetch(`/api/containers/${id}/action`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action })
          });
          await onDone();
        } finally {
          setPending(false);
        }
      }}
    >
      {action === "start" ? "Start" : action === "stop" ? "Stop" : "Restart"}
    </Button>
  );
}

function QuickActions({ onRefresh }: { onRefresh: () => Promise<void> }) {
  const [latestAlerts, setLatestAlerts] = useState<AlertRecord[]>([]);
  const [loading, setLoading] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/alerts")
      .then((response) => response.json())
      .then((payload) => setLatestAlerts(payload.alerts.slice(0, 3)))
      .catch(() => undefined);
  }, []);

  async function runAction(path: string) {
    setLoading(path);
    try {
      await fetch(path, { method: "POST" });
      await onRefresh();
      const response = await fetch("/api/alerts");
      if (response.ok) {
        const payload = await response.json();
        setLatestAlerts(payload.alerts.slice(0, 3));
      }
    } finally {
      setLoading(null);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Quick Actions</CardTitle>
        <CardSubtitle>Fast maintenance commands and latest alerts</CardSubtitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <Button variant="secondary" className="w-full justify-start" disabled={loading !== null} onClick={() => runAction("/api/quick-actions/restart-stopped")}>
          <ArrowUpRight className="h-4 w-4" />
          Restart all stopped containers
        </Button>
        <Button variant="secondary" className="w-full justify-start" disabled={loading !== null} onClick={() => runAction("/api/quick-actions/cleanup-images")}>
          <TriangleAlert className="h-4 w-4" />
          Cleanup unused Docker images
        </Button>
        <div className="rounded-2xl border border-white/8 bg-black/20 p-4">
          <p className="text-sm font-medium text-white">Latest alerts</p>
          <div className="mt-3 space-y-2">
            {latestAlerts.length ? (
              latestAlerts.map((alert) => (
                <div key={alert.id} className="rounded-xl border border-white/8 bg-white/5 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm text-white">{alert.title}</p>
                    <Badge variant={alert.severity === "critical" ? "danger" : alert.severity === "warning" ? "warning" : "info"}>
                      {alert.severity}
                    </Badge>
                  </div>
                  <p className="mt-1 text-xs text-slate-400">{alert.message}</p>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-400">No alerts yet.</p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function AlertsPanel({ alerts }: { alerts: AlertRecord[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent alerts</CardTitle>
        <CardSubtitle>Stored locally in JSON for portability</CardSubtitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {alerts.length ? (
          alerts.map((alert) => (
            <div key={alert.id} className="rounded-2xl border border-white/8 bg-black/20 p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-white">{alert.title}</p>
                  <p className="mt-1 text-sm text-slate-400">{alert.message}</p>
                </div>
                <Badge variant={alert.severity === "critical" ? "danger" : alert.severity === "warning" ? "warning" : "info"}>
                  {alert.severity}
                </Badge>
              </div>
              <p className="mt-3 text-xs text-slate-500">{formatDateTime(alert.createdAt)}</p>
            </div>
          ))
        ) : (
          <div className="rounded-2xl border border-dashed border-white/10 bg-black/20 p-6 text-sm text-slate-400">
            No alerts have been recorded yet.
          </div>
        )}
      </CardContent>
    </Card>
  );
}
