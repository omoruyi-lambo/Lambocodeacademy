import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createPlaybackToken, getVideoStatus } from "@/lib/video/provider";

export async function GET(request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  const lessonId = new URL(request.url).searchParams.get("lesson_id");
  if (!lessonId) return NextResponse.json({ error: "lesson_id is required." }, { status: 422 });
  const { data: lesson } = await supabase.from("lessons").select("id, course_id, is_published, course:courses(id, status, instructor_id)").eq("id", lessonId).maybeSingle();
  if (!lesson || !lesson.course) return NextResponse.json({ error: "Lesson not found." }, { status: 404 });
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  const staff = profile?.role === "admin" || (profile?.role === "instructor" && lesson.course.instructor_id === user.id);
  if (!staff && (!lesson.is_published || lesson.course.status !== "available")) return NextResponse.json({ error: "This lesson is not available." }, { status: 403 });
  if (!staff) {
    const { data: enrollment } = await supabase.from("enrollments").select("id").eq("student_id", user.id).eq("course_id", lesson.course_id).in("enrollment_status", ["enrolled", "completed"]).maybeSingle();
    if (!enrollment) return NextResponse.json({ error: "You must be enrolled in this course." }, { status: 403 });
  }
  const { data: video } = await supabase.from("lesson_videos").select("provider, provider_asset_id, playback_id, processing_status, thumbnail_url, metadata").eq("lesson_id", lessonId).maybeSingle();
  if (!video) return NextResponse.json({ error: "No video has been attached to this lesson." }, { status: 404 });
  if (video.processing_status !== "ready" || !video.playback_id) {
    try {
      const status = await getVideoStatus(video.provider_asset_id, video.metadata?.mux_upload_id);
      await supabase.from("lesson_videos").update({ provider_asset_id: status.assetId, playback_id: status.playbackId, processing_status: status.processingStatus, duration_seconds: status.durationSeconds, thumbnail_url: status.thumbnailUrl || video.thumbnail_url, updated_at: new Date().toISOString() }).eq("lesson_id", lessonId);
      Object.assign(video, { provider_asset_id: status.assetId, playback_id: status.playbackId, processing_status: status.processingStatus, thumbnail_url: status.thumbnailUrl || video.thumbnail_url });
    } catch (error) {
      if (!staff) return NextResponse.json({ error: error.message }, { status: 503 });
    }
  }
  if (video.processing_status !== "ready" && !staff) return NextResponse.json({ error: "This video is still processing." }, { status: 409 });
  try {
    if (!video.playback_id) return NextResponse.json({ error: "Mux is still preparing this video." }, { status: 409 });
    const token = await createPlaybackToken(video.playback_id);
    return NextResponse.json({ playbackId: video.playback_id, playbackToken: token, thumbnailUrl: video.thumbnail_url, expiresIn: 900 });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 503 });
  }
}
