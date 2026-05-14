"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Save, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardSubtitle, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { AppSettings } from "@/lib/types";

export function SettingsClient({ initialSettings }: { initialSettings: AppSettings }) {
  const router = useRouter();
  const [settings, setSettings] = useState(initialSettings);
  const [saving, setSaving] = useState(false);

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Settings</CardTitle>
          <CardSubtitle>Adjust refresh timing, alert thresholds, and the displayed server name.</CardSubtitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <Field label="Server name" value={settings.serverName} onChange={(value) => setSettings({ ...settings, serverName: value })} />
          <Field
            label="Refresh interval (seconds)"
            value={String(settings.refreshIntervalSeconds)}
            type="number"
            min={2}
            max={60}
            onChange={(value) => setSettings({ ...settings, refreshIntervalSeconds: Number(value) })}
          />
          <Field
            label="CPU alert threshold"
            value={String(settings.thresholds.cpu)}
            type="number"
            min={1}
            max={100}
            onChange={(value) => setSettings({ ...settings, thresholds: { ...settings.thresholds, cpu: Number(value) } })}
          />
          <Field
            label="Disk alert threshold"
            value={String(settings.thresholds.disk)}
            type="number"
            min={1}
            max={100}
            onChange={(value) => setSettings({ ...settings, thresholds: { ...settings.thresholds, disk: Number(value) } })}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Configuration summary</CardTitle>
          <CardSubtitle>Stored locally and reused across dashboard refreshes.</CardSubtitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-2xl border border-white/8 bg-black/20 p-4 text-sm text-slate-300">
            <div className="flex items-center gap-2 font-medium text-white">
              <SlidersHorizontal className="h-4 w-4 text-cyan-300" />
              Current settings
            </div>
            <pre className="mt-3 overflow-auto text-xs text-slate-300">{JSON.stringify(settings, null, 2)}</pre>
          </div>
          <Button
            variant="primary"
            disabled={saving}
            onClick={async () => {
              setSaving(true);
              try {
                await fetch("/api/settings", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify(settings)
                });
                router.refresh();
              } finally {
                setSaving(false);
              }
            }}
          >
            <Save className="h-4 w-4" />
            {saving ? "Saving..." : "Save settings"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  min,
  max
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  min?: number;
  max?: number;
}) {
  return (
    <label className="space-y-2">
      <span className="text-sm text-slate-300">{label}</span>
      <Input type={type} value={value} min={min} max={max} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}
