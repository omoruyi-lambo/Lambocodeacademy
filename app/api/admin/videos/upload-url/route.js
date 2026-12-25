import { NextResponse } from "next/server";
import { getAdminContext } from "@/lib/auth/admin-api";
import { createVideoUploadUrl, selectedVideoProvider } from "@/lib/video/provider";

export async function POST(request) {
  const context = await getAdminContext();
  if (context.response) return context.response;
  const body = await request.json();
  if (!body.lesson_id) return NextResponse.json({ error: "lesson_id is required." }, { status: 422 });
  const [{ count }, { data: existing }] = await Promise.all([
    context.supabase.from("lesson_videos").select("id", { count: "exact", head: true }),
    context.supabase.from("lesson_videos").select("id").eq("lesson_id", body.lesson_id).maybeSingle(),
  ]);
  if (existing) return NextResponse.json({ error: "This lesson already has a video. Remove it before uploading a replacement." }, { status: 409 });
  if ((count ?? 0) >= 10) return NextResponse.json({ error: "Mux Free Plan limit reached: 10 stored video assets. Delete an unused asset or deliberately choose a paid plan before adding another." }, { status: 409 });
  try {
    const result = await createVideoUploadUrl();
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 503 });
  }
}
