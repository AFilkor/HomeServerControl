import type { ReactNode } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { loadSettings } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: Readonly<{ children: ReactNode }>) {
  const settings = await loadSettings();
  return <AppShell serverName={settings.serverName}>{children}</AppShell>;
}
