import fs from "node:fs/promises";
import { createClient } from "@supabase/supabase-js";

const courseSlug = process.env.TEST_COURSE_SLUG || "complete-ai-tools-masterclass";
const studentEmail = process.env.TEST_STUDENT_EMAIL || "isaiahomoruyi4@gmail.com";
const videoPath = process.argv[2] || "public/hero.mp4";
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { autoRefreshToken: false, persistSession: false } });
const muxAuth = `Basic ${Buffer.from(`${process.env.MUX_TOKEN_ID}:${process.env.MUX_TOKEN_SECRET}`).toString("base64")}`;

function assert(value, message) { if (!value) throw new Error(message); }
async function mux(path, options = {}) { const response = await fetch(`https://api.mux.com/video/v1${path}`, { ...options, headers: { Authorization: muxAuth, "Content-Type": "application/json", ...(options.headers || {}) } }); const result = await response.json(); if (!response.ok) throw new Error(result.error?.messages?.join(" ") || result.error?.message || `Mux request failed: ${response.status}`); return result.data; }
async function waitForUpload(uploadId) { for (let attempt = 0; attempt < 30; attempt += 1) { const upload = await mux(`/uploads/${uploadId}`); if (upload.asset_id) return upload; await new Promise((resolve) => setTimeout(resolve, 2000)); } throw new Error("Mux did not create an asset within one minute."); }

const video = await fs.readFile(videoPath);
assert(video.length > 0, "The test video is empty.");
assert(process.env.MUX_TOKEN_ID && process.env.MUX_TOKEN_SECRET, "Mux API credentials are missing.");

const { data: course, error: courseError } = await supabase.from("courses").select("id, title, status").eq("slug", courseSlug).single();
assert(!courseError && course, `Course not found: ${courseSlug}`);
const { data: user, error: userError } = await supabase.from("profiles").select("id, email, role").eq("email", studentEmail).single();
assert(!userError && user, `Profile not found: ${studentEmail}`);

await supabase.from("courses").update({ status: "available", is_featured: true }).eq("id", course.id);
let { data: module } = await supabase.from("course_modules").select("id").eq("course_id", course.id).eq("title", "Test module").maybeSingle();
if (!module) { const result = await supabase.from("course_modules").insert({ course_id: course.id, title: "Test module", description: "Temporary module for end-to-end testing.", module_order: 1 }).select("id").single(); assert(!result.error, result.error?.message); module = result.data; }
let { data: lesson } = await supabase.from("lessons").select("id").eq("course_id", course.id).eq("title", "Welcome lesson (test)").maybeSingle();
if (!lesson) { const result = await supabase.from("lessons").insert({ course_id: course.id, module_id: module.id, title: "Welcome lesson (test)", description: "Temporary test lesson using the existing homepage video.", lesson_order: 1, estimated_duration: 1, is_published: true }).select("id").single(); assert(!result.error, result.error?.message); lesson = result.data; }

let { data: lessonVideo } = await supabase.from("lesson_videos").select("id, provider_asset_id, playback_id, processing_status, metadata").eq("lesson_id", lesson.id).maybeSingle();
if (!lessonVideo) {
  const upload = await mux("/uploads", { method: "POST", body: JSON.stringify({ cors_origin: process.env.NEXT_PUBLIC_SITE_URL || "*", new_asset_settings: { playback_policies: ["signed"], video_quality: "basic" } }) });
  const uploadResponse = await fetch(upload.url, { method: "PUT", headers: { "Content-Type": "video/mp4" }, body: video });
  assert(uploadResponse.ok, `Video upload failed: ${uploadResponse.status}`);
  const completedUpload = await waitForUpload(upload.id);
  const asset = await mux(`/assets/${completedUpload.asset_id}`);
  const playback = asset.playback_ids?.find((item) => item.policy === "signed");
  assert(playback, "Mux did not return a signed playback ID.");
  const result = await supabase.from("lesson_videos").insert({ lesson_id: lesson.id, provider: "mux", provider_asset_id: asset.id, playback_id: playback.id, processing_status: asset.status === "ready" ? "ready" : "processing", duration_seconds: Math.round(asset.duration || 0) || null, thumbnail_url: `https://image.mux.com/${playback.id}/thumbnail.jpg`, metadata: { mux_upload_id: upload.id, test_asset: true } }).select("id, provider_asset_id, playback_id, processing_status").single();
  assert(!result.error, result.error?.message); lessonVideo = result.data;
}

const enrollment = await supabase.from("enrollments").upsert({ student_id: user.id, course_id: course.id, enrollment_status: "enrolled" }, { onConflict: "student_id,course_id" }).select("id, enrollment_status").single();
assert(!enrollment.error, enrollment.error?.message);
console.log(JSON.stringify({ course: { id: course.id, title: course.title, slug: courseSlug, status: "available", featured: true }, user, module, lesson, lessonVideo, enrollment: enrollment.data, videoPath }, null, 2));
