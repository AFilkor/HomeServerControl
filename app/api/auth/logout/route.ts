import { NextResponse } from "next/server";
import { buildClearedCookie } from "@/lib/session";

export async function POST() {
  const response = NextResponse.json({ ok: true });
  response.headers.set("Set-Cookie", buildClearedCookie());
  return response;
}
