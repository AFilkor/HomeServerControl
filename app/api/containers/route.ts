import { NextResponse } from "next/server";
import { listContainers } from "@/lib/docker";
import { requireSessionResponse } from "@/lib/auth-guard";

export async function GET(request: Request) {
  const auth = await requireSessionResponse(request);
  if (auth instanceof Response) return auth;
  const containers = await listContainers();
  return NextResponse.json({ containers });
}
