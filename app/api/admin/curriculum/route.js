import { NextResponse } from "next/server";
import { getAdminContext } from "@/lib/auth/admin-api";

export async function GET(request) {
  const context = await getAdminContext();
  if (context.response) return context.response;
  const courseId = new URL(request.url).searchParams.get("course_id");
  if (!courseId) return NextResponse.json({ error: "course_id is required." }, { status: 422 });
  const [{ data: modules, error: moduleError }, { data: lessons, error: lessonError }] = await Promise.all([
    context.supabase.from("course_modules").select("*").eq("course_id", courseId).order("module_order"),
    context.supabase.from("lessons").select("*").eq("course_id", courseId).order("lesson_order"),
  ]);
  if (moduleError || lessonError) return NextResponse.json({ error: "Could not load curriculum." }, { status: 400 });
  return NextResponse.json({ modules: (modules ?? []).map((module) => ({ ...module, lessons: (lessons ?? []).filter((lesson) => lesson.module_id === module.id) })) });
}

export async function POST(request) {
  const context = await getAdminContext();
  if (context.response) return context.response;
  const body = await request.json();
  if (!body.course_id || !body.type) return NextResponse.json({ error: "course_id and type are required." }, { status: 422 });
  if (body.type === "module") {
    const { data: last } = await context.supabase.from("course_modules").select("module_order").eq("course_id", body.course_id).order("module_order", { ascending: false }).limit(1).maybeSingle();
    const { data, error } = await context.supabase.from("course_modules").insert({ course_id: body.course_id, title: String(body.title ?? "New module").trim(), description: String(body.description ?? "").trim(), module_order: (last?.module_order ?? 0) + 1 }).select().single();
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    await context.supabase.from("audit_logs").insert({ actor_id: context.user.id, action: "module.created", entity_type: "course_module", entity_id: data.id, metadata: { course_id: body.course_id } });
    return NextResponse.json({ item: data }, { status: 201 });
  }
  if (body.type === "lesson") {
    const { data: last } = await context.supabase.from("lessons").select("lesson_order").eq("course_id", body.course_id).order("lesson_order", { ascending: false }).limit(1).maybeSingle();
    const { data, error } = await context.supabase.from("lessons").insert({ course_id: body.course_id, module_id: body.module_id || null, title: String(body.title ?? "New lesson").trim(), description: String(body.description ?? "").trim(), lesson_order: (last?.lesson_order ?? 0) + 1, video_url: body.video_url || null, estimated_duration: body.estimated_duration || null, resources: Array.isArray(body.resources) ? body.resources : [], is_published: false, is_free_preview: Boolean(body.is_free_preview) }).select().single();
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    await context.supabase.from("audit_logs").insert({ actor_id: context.user.id, action: "lesson.created", entity_type: "lesson", entity_id: data.id, metadata: { course_id: body.course_id } });
    return NextResponse.json({ item: data }, { status: 201 });
  }
  return NextResponse.json({ error: "Unknown curriculum item type." }, { status: 422 });
}

export async function PATCH(request) {
  const context = await getAdminContext();
  if (context.response) return context.response;
  const body = await request.json();
  if (!body.id || !body.type) return NextResponse.json({ error: "id and type are required." }, { status: 422 });
  const table = body.type === "module" ? "course_modules" : body.type === "lesson" ? "lessons" : null;
  if (!table) return NextResponse.json({ error: "Unknown curriculum item type." }, { status: 422 });
  const payload = {};
  ["title", "description", "module_order", "lesson_order", "module_id", "video_url", "estimated_duration", "is_published", "is_free_preview", "resources"].forEach((key) => { if (body[key] !== undefined) payload[key] = body[key]; });
  const { data, error } = await context.supabase.from(table).update(payload).eq("id", body.id).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ item: data });
}

export async function DELETE(request) {
  const context = await getAdminContext();
  if (context.response) return context.response;
  const params = new URL(request.url).searchParams;
  const table = params.get("type") === "module" ? "course_modules" : params.get("type") === "lesson" ? "lessons" : null;
  if (!table || !params.get("id")) return NextResponse.json({ error: "type and id are required." }, { status: 422 });
  const { error } = await context.supabase.from(table).delete().eq("id", params.get("id"));
  if (error) return NextResponse.json({ error: "Curriculum item could not be deleted." }, { status: 400 });
  return NextResponse.json({ ok: true });
}
