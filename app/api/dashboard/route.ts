import { NextResponse } from "next/server";
import { getDashboardPayload } from "@/lib/docker";
import { loadSettings } from "@/lib/store";
import { requireSessionResponse } from "@/lib/auth-guard";

export async function GET(request: Request) {
  const auth = await requireSessionResponse(request);
  if (auth instanceof Response) return auth;

  const settings = await loadSettings();
  const payload = await getDashboardPayload(settings);
  return NextResponse.json(payload);
}
