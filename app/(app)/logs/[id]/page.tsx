import { LogsViewer } from "@/components/dashboard/logs-viewer";

export const dynamic = "force-dynamic";

export default async function LogsPage({
  params
}: {
  params: Promise<{
    id: string;
  }>;
}) {
  const { id } = await params;
  return <LogsViewer containerId={id} />;
}
