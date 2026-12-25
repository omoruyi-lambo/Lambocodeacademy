import { NextResponse } from "next/server";
import { getAdminContext } from "@/lib/auth/admin-api";
import { deleteAsset, getUploadStatus, selectedVideoProvider } from "@/lib/video/provider";

export async function POST(request) {
  const context = await getAdminContext();
  if (context.response) return context.response;
  const body = await request.json();
  if (!body.lesson_id || !body.upload_id) return NextResponse.json({ error: "lesson_id and upload_id are required." }, { status: 422 });
  const { data: lesson } = await context.supabase.from("lessons").select("id").eq("id", body.lesson_id).maybeSingle();
  if (!lesson) return NextResponse.json({ error: "Lesson not found." }, { status: 404 });
  let upload;
  try { upload = await getUploadStatus(body.upload_id); } catch (error) { return NextResponse.json({ error: error.message }, { status: 503 }); }
  const assetId = upload.asset_id || String(body.upload_id);
  const { data, error } = await context.supabase.from("lesson_videos").upsert({ lesson_id: body.lesson_id, provider: "mux", provider_asset_id: assetId, playback_id: null, thumbnail_url: null, processing_status: "processing", metadata: { mux_upload_id: body.upload_id }, updated_at: new Date().toISOString() }, { onConflict: "lesson_id" }).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  await context.supabase.from("audit_logs").insert({ actor_id: context.user.id, action: "lesson.video.attached", entity_type: "lesson_video", entity_id: data.id, metadata: { lesson_id: body.lesson_id } });
  return NextResponse.json({ video: data }, { status: 201 });
}

export async function DELETE(request) {
  const context = await getAdminContext();
  if (context.response) return context.response;
  const id = new URL(request.url).searchParams.get("lesson_id");
  if (!id) return NextResponse.json({ error: "lesson_id is required." }, { status: 422 });
  const { data: video } = await context.supabase.from("lesson_videos").select("provider_asset_id, metadata").eq("lesson_id", id).maybeSingle();
  if (video?.provider_asset_id) {
    try {
      let assetId = video.provider_asset_id;
      if (video.metadata?.mux_upload_id) { const upload = await getUploadStatus(video.metadata.mux_upload_id); assetId = upload.asset_id; }
      if (assetId) await deleteAsset(assetId);
    } catch (error) { return NextResponse.json({ error: `Mux asset could not be deleted: ${error.message}` }, { status: 503 }); }
  }
  const { error } = await context.supabase.from("lesson_videos").delete().eq("lesson_id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
