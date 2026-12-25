import { NextResponse } from "next/server";
import { getAdminContext } from "@/lib/auth/admin-api";
import { selectedVideoProvider } from "@/lib/video/provider";

export async function POST(request) {
  const context = await getAdminContext();
  if (context.response) return context.response;
  const body = await request.json();
  if (!body.lesson_id || !body.provider_asset_id) return NextResponse.json({ error: "lesson_id and provider_asset_id are required." }, { status: 422 });
  const { data: lesson } = await context.supabase.from("lessons").select("id").eq("id", body.lesson_id).maybeSingle();
  if (!lesson) return NextResponse.json({ error: "Lesson not found." }, { status: 404 });
  const { data, error } = await context.supabase.from("lesson_videos").upsert({ lesson_id: body.lesson_id, provider: body.provider || selectedVideoProvider(), provider_asset_id: String(body.provider_asset_id), playback_id: body.playback_id || body.provider_asset_id, thumbnail_url: body.thumbnail_url || null, processing_status: "processing", updated_at: new Date().toISOString() }, { onConflict: "lesson_id" }).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  await context.supabase.from("audit_logs").insert({ actor_id: context.user.id, action: "lesson.video.attached", entity_type: "lesson_video", entity_id: data.id, metadata: { lesson_id: body.lesson_id } });
  return NextResponse.json({ video: data }, { status: 201 });
}

export async function DELETE(request) {
  const context = await getAdminContext();
  if (context.response) return context.response;
  const id = new URL(request.url).searchParams.get("lesson_id");
  if (!id) return NextResponse.json({ error: "lesson_id is required." }, { status: 422 });
  const { error } = await context.supabase.from("lesson_videos").delete().eq("lesson_id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
