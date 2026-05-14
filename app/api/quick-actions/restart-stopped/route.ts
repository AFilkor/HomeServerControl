import { NextResponse } from "next/server";
import { registerActionAlert, restartStoppedContainers } from "@/lib/docker";
import { requireSessionResponse } from "@/lib/auth-guard";

export async function POST(request: Request) {
  const auth = await requireSessionResponse(request);
  if (auth instanceof Response) return auth;

  const result = await restartStoppedContainers();
  await registerActionAlert("restart_all", `Restarted ${result.restarted} stopped container${result.restarted === 1 ? "" : "s"}.`);
  return NextResponse.json(result);
}
