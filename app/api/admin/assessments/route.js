import { NextResponse } from "next/server";
import { getAdminContext } from "@/lib/auth/admin-api";

export async function GET(request) {
  const context = await getAdminContext(); if (context.response) return context.response;
  const type = new URL(request.url).searchParams.get("type") || "assignments";
  const query = type === "quizzes" ? context.supabase.from("quizzes").select("*, course:courses(id,title), module:course_modules(id,title)").order("created_at", { ascending: false }) : context.supabase.from("assignments").select("*, course:courses(id,title), module:course_modules(id,title)").order("created_at", { ascending: false });
  const { data, error } = await query; return NextResponse.json({ items: data ?? [], error: error?.message ?? null }, { status: error ? 400 : 200 });
}

export async function POST(request) {
  const context = await getAdminContext(); if (context.response) return context.response;
  const body = await request.json(); const type = body.type || "assignment";
  if (!body.course_id || !body.title?.trim()) return NextResponse.json({ error: "Course and title are required." }, { status: 422 });
  if (type === "quiz") {
    const payload = { course_id: body.course_id, module_id: body.module_id || null, title: String(body.title).trim(), description: String(body.description || "").trim(), time_limit_minutes: body.time_limit_minutes ? Number(body.time_limit_minutes) : null, passing_score: Number(body.passing_score ?? 50), max_attempts: Number(body.max_attempts ?? 1), is_published: Boolean(body.is_published) };
    if (payload.passing_score < 0 || payload.passing_score > 100 || payload.max_attempts < 1) return NextResponse.json({ error: "Invalid quiz settings." }, { status: 422 });
    const { data, error } = await context.supabase.from("quizzes").insert(payload).select().single(); if (error) return NextResponse.json({ error: error.message }, { status: 400 }); return NextResponse.json({ item: data }, { status: 201 });
  }
  const payload = { course_id: body.course_id, module_id: body.module_id || null, title: String(body.title).trim(), description: String(body.description || "").trim(), submission_instructions: String(body.submission_instructions || "").trim(), due_date: body.due_date || null, max_marks: Number(body.max_marks ?? 100), submission_types: Array.isArray(body.submission_types) ? body.submission_types : ["text"], is_published: Boolean(body.is_published), is_archived: false };
  if (!Number.isFinite(payload.max_marks) || payload.max_marks <= 0) return NextResponse.json({ error: "Maximum marks must be positive." }, { status: 422 });
  const { data, error } = await context.supabase.from("assignments").insert(payload).select().single(); if (error) return NextResponse.json({ error: error.message }, { status: 400 }); return NextResponse.json({ item: data }, { status: 201 });
}

export async function PATCH(request) {
  const context = await getAdminContext(); if (context.response) return context.response;
  const body = await request.json(); if (!body.id) return NextResponse.json({ error: "Assessment id is required." }, { status: 422 });
  const table = body.type === "quiz" ? "quizzes" : "assignments"; const allowed = table === "quizzes" ? ["title", "description", "module_id", "time_limit_minutes", "passing_score", "max_attempts", "is_published"] : ["title", "description", "submission_instructions", "module_id", "due_date", "max_marks", "submission_types", "is_published", "is_archived"];
  const payload = Object.fromEntries(allowed.filter((key) => body[key] !== undefined).map((key) => [key, body[key]])); const { data, error } = await context.supabase.from(table).update(payload).eq("id", body.id).select().single(); if (error) return NextResponse.json({ error: error.message }, { status: 400 }); return NextResponse.json({ item: data });
}

export async function DELETE(request) { const context = await getAdminContext(); if (context.response) return context.response; const params = new URL(request.url).searchParams; const table = params.get("type") === "quiz" ? "quizzes" : "assignments"; const { error } = await context.supabase.from(table).delete().eq("id", params.get("id")); if (error) return NextResponse.json({ error: error.message }, { status: 400 }); return NextResponse.json({ ok: true }); }
