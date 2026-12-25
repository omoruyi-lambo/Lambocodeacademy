import { NextResponse } from "next/server";
import { getAdminContext } from "@/lib/auth/admin-api";

const allowedTypes = new Set(["application/pdf", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "application/vnd.openxmlformats-officedocument.presentationml.presentation", "application/zip", "application/x-zip-compressed", "text/plain"]);
const allowedExtensions = new Set(["pdf", "docx", "pptx", "zip", "txt"]);

export async function POST(request) {
  const context = await getAdminContext();
  if (context.response) return context.response;
  const form = await request.formData();
  const lessonId = String(form.get("lesson_id") || "");
  const file = form.get("file");
  if (!lessonId || !file || typeof file.arrayBuffer !== "function") return NextResponse.json({ error: "lesson_id and file are required." }, { status: 422 });
  const extension = String(file.name || "").toLowerCase().split(".").pop();
  if (!allowedExtensions.has(extension) || !allowedTypes.has(file.type)) return NextResponse.json({ error: "Only PDF, DOCX, PPTX, ZIP and TXT resources are allowed." }, { status: 415 });
  if (file.size <= 0 || file.size > 52428800) return NextResponse.json({ error: "Resources must be smaller than 50 MB." }, { status: 413 });
  const { data: lesson } = await context.supabase.from("lessons").select("id").eq("id", lessonId).maybeSingle();
  if (!lesson) return NextResponse.json({ error: "Lesson not found." }, { status: 404 });
  const safeName = String(file.name).replace(/[^a-zA-Z0-9._-]/g, "-");
  const path = `${lessonId}/${crypto.randomUUID()}-${safeName}`;
  const upload = await context.supabase.storage.from("lesson-resources").upload(path, await file.arrayBuffer(), { contentType: file.type, upsert: false });
  if (upload.error) return NextResponse.json({ error: upload.error.message }, { status: 400 });
  const { data, error } = await context.supabase.from("lesson_resources").insert({ lesson_id: lessonId, title: String(form.get("title") || file.name), file_path: path, file_type: file.type, file_size: file.size }).select().single();
  if (error) { await context.supabase.storage.from("lesson-resources").remove([path]); return NextResponse.json({ error: error.message }, { status: 400 }); }
  return NextResponse.json({ resource: data }, { status: 201 });
}
