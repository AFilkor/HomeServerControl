"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Copy, RefreshCw, Terminal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardSubtitle, CardTitle } from "@/components/ui/card";
import type { LogLine } from "@/lib/types";
import { formatDateTime } from "@/lib/utils";

export function LogsViewer({ containerId }: { containerId: string }) {
  const [lines, setLines] = useState<LogLine[]>([]);
  const [loading, setLoading] = useState(false);
  const logViewportRef = useRef<HTMLDivElement | null>(null);

  async function loadLogs() {
    setLoading(true);
    try {
      const response = await fetch(`/api/containers/${containerId}/logs?lines=180`, { cache: "no-store" });
      if (response.ok) {
        const payload = (await response.json()) as { logs: LogLine[] };
        setLines(payload.logs);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadLogs();
    const interval = setInterval(loadLogs, 8000);
    return () => clearInterval(interval);
  }, [containerId]);

  useEffect(() => {
    if (logViewportRef.current) {
      logViewportRef.current.scrollTop = logViewportRef.current.scrollHeight;
    }
  }, [lines]);

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <Link href="/dashboard" className="mb-3 inline-flex text-sm text-cyan-200 hover:text-cyan-100">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to dashboard
              </Link>
              <CardTitle>Container logs</CardTitle>
              <CardSubtitle>{containerId}</CardSubtitle>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="info">
                <Terminal className="mr-1 h-3.5 w-3.5" />
                Terminal view
              </Badge>
              <Button variant="secondary" onClick={loadLogs} disabled={loading}>
                <RefreshCw className={loading ? "h-4 w-4 animate-spin" : "h-4 w-4"} />
                Refresh
              </Button>
              <Button
                variant="secondary"
                onClick={async () => {
                  await navigator.clipboard.writeText(lines.map((line) => `[${line.timestamp}] ${line.message}`).join("\n"));
                }}
              >
                <Copy className="h-4 w-4" />
                Copy
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-hidden rounded-3xl border border-white/8 bg-[#060914]">
            <div className="border-b border-white/8 px-4 py-3 text-xs uppercase tracking-[0.24em] text-slate-500">
              Auto-scrolling log buffer
            </div>
            <div ref={logViewportRef} className="max-h-[70vh] overflow-auto px-4 py-4 font-mono text-sm leading-6 text-slate-200">
              {lines.length ? (
                lines.map((line) => (
                  <div key={`${line.timestamp}-${line.message}`} className="flex gap-4 py-0.5">
                    <span className="shrink-0 text-slate-500">{formatDateTime(line.timestamp)}</span>
                    <span
                      className={
                        line.level === "error" ? "text-red-300" : line.level === "warn" ? "text-amber-200" : "text-slate-100"
                      }
                    >
                      {line.message}
                    </span>
                  </div>
                ))
              ) : (
                <div className="py-16 text-center text-slate-400">No logs available yet.</div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
