import { NextResponse } from "next/server";
import { z } from "zod";
import { loadSettings, saveSettings } from "@/lib/store";
import { requireSessionResponse } from "@/lib/auth-guard";

const schema = z.object({
  serverName: z.string().min(1).max(80),
  refreshIntervalSeconds: z.number().min(2).max(60),
  thresholds: z.object({
    cpu: z.number().min(1).max(100),
    disk: z.number().min(1).max(100)
  })
});

export async function GET(request: Request) {
  const auth = await requireSessionResponse(request);
  if (auth instanceof Response) return auth;
  const settings = await loadSettings();
  return NextResponse.json(settings);
}

export async function POST(request: Request) {
  const auth = await requireSessionResponse(request);
  if (auth instanceof Response) return auth;

  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid settings payload" }, { status: 400 });
  }

  const settings = await saveSettings(parsed.data);
  return NextResponse.json(settings);
}
