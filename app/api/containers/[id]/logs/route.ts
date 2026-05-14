import { NextResponse } from "next/server";
import { getContainerLogs } from "@/lib/docker";
import { requireSessionResponse } from "@/lib/auth-guard";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireSessionResponse(request);
  if (auth instanceof Response) return auth;

  const url = new URL(request.url);
  const lines = Number(url.searchParams.get("lines") ?? "120");
  const { id } = await params;
  const logs = await getContainerLogs(id, Number.isFinite(lines) ? lines : 120);
  return NextResponse.json({ logs });
}
