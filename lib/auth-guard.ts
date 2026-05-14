import { NextResponse } from "next/server";
import { readSessionFromRequest } from "@/lib/session";

export async function requireSessionResponse(request: Request) {
  const session = await readSessionFromRequest(request);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return session;
}
