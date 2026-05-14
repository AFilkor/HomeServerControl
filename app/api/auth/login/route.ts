import { NextResponse } from "next/server";
import { z } from "zod";
import { env } from "@/lib/env";
import { buildSessionCookie } from "@/lib/session";

const schema = z.object({
  username: z.string().min(1),
  password: z.string().min(1)
});

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid credentials" }, { status: 400 });
  }

  const allowedUsername = env("ADMIN_USERNAME", "admin");
  const allowedPassword = env("ADMIN_PASSWORD", "change-me");
  if (parsed.data.username !== allowedUsername || parsed.data.password !== allowedPassword) {
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  }

  const response = NextResponse.json({ ok: true });
  response.headers.set("Set-Cookie", await buildSessionCookie(parsed.data.username));
  return response;
}
