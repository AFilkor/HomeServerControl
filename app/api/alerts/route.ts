import { NextResponse } from "next/server";
import { getAlerts } from "@/lib/docker";
import { requireSessionResponse } from "@/lib/auth-guard";

export async function GET(request: Request) {
  const auth = await requireSessionResponse(request);
  if (auth instanceof Response) return auth;
  const alerts = await getAlerts();
  return NextResponse.json({ alerts });
}
