import { NextResponse } from "next/server";
import { getAdminContext } from "@/lib/auth/admin-api";
import { createVideoUploadUrl, selectedVideoProvider } from "@/lib/video/provider";

export async function POST(request) {
  const context = await getAdminContext();
  if (context.response) return context.response;
  if (selectedVideoProvider() !== "cloudflare_stream") return NextResponse.json({ error: "The selected video provider is not supported yet." }, { status: 503 });
  try {
    const body = await request.json();
    const result = await createVideoUploadUrl({ maxDurationSeconds: Math.min(7200, Math.max(1, Number(body.maxDurationSeconds) || 7200)) });
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 503 });
  }
}
