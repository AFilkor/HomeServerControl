import { NextResponse } from "next/server";
import { cleanupUnusedImages, registerActionAlert } from "@/lib/docker";
import { requireSessionResponse } from "@/lib/auth-guard";

export async function POST(request: Request) {
  const auth = await requireSessionResponse(request);
  if (auth instanceof Response) return auth;

  const result = await cleanupUnusedImages();
  await registerActionAlert("cleanup_images", `Reclaimed ${result.reclaimed} from ${result.deleted} unused image${result.deleted === 1 ? "" : "s"}.`);
  return NextResponse.json(result);
}
