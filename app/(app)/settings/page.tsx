import { SettingsClient } from "@/components/settings/settings-client";
import { loadSettings } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const settings = await loadSettings();
  return <SettingsClient initialSettings={settings} />;
}
