import { DashboardClient } from "@/components/dashboard/dashboard-client";
import { getDashboardPayload } from "@/lib/docker";
import { loadSettings } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const settings = await loadSettings();
  const payload = await getDashboardPayload(settings);
  return <DashboardClient initialData={payload} />;
}
