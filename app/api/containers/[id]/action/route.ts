import { NextResponse } from "next/server";
import { z } from "zod";
import { restartContainer, startContainer, stopContainer } from "@/lib/docker";
import { requireSessionResponse } from "@/lib/auth-guard";

const schema = z.object({
  action: z.enum(["start", "stop", "restart"])
});

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireSessionResponse(request);
  if (auth instanceof Response) return auth;

  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  }

  const { id: containerId } = await params;
  const action = parsed.data.action;
  const result =
    action === "start" ? await startContainer(containerId) : action === "stop" ? await stopContainer(containerId) : await restartContainer(containerId);

  return NextResponse.json(result);
}
