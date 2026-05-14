import { NextResponse } from "next/server";
import { readSessionFromRequest } from "@/lib/session";

export async function GET(request: Request) {
  const session = await readSessionFromRequest(request);
  if (!session) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
  return NextResponse.json({ authenticated: true, user: session });
}
