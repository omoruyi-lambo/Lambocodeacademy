import { NextResponse } from "next/server";
import { getAdminContext, cleanList, slugify } from "@/lib/auth/admin-api";

const allowedStatuses = new Set(["draft", "coming-soon", "available", "archived"]);
const allowedLevels = new Set(["Beginner", "Beginner to Intermediate", "Intermediate", "Advanced"]);

function coursePayload(body, partial = false) {
  const payload = {};
  if (!partial || body.title !== undefined) payload.title = String(body.title ?? "").trim();
  if (!partial || body.slug !== undefined) payload.slug = slugify(body.slug || body.title);
  if (!partial || body.department_id !== undefined) payload.department_id = body.department_id || null;
  if (!partial || body.description !== undefined) payload.description = String(body.description ?? "").trim();
  if (body.thumbnail_url !== undefined) payload.thumbnail_url = body.thumbnail_url || null;
  if (!partial || body.level !== undefined) payload.level = body.level;
  if (body.price !== undefined) payload.price = body.price === "" || body.price == null ? null : Number(body.price);
  if (!partial || body.status !== undefined) payload.status = body.status || "draft";
  if (body.learning_objectives !== undefined) payload.learning_objectives = cleanList(body.learning_objectives);
  if (body.requirements !== undefined) payload.requirements = cleanList(body.requirements);
  if (body.intended_audience !== undefined) payload.intended_audience = String(body.intended_audience ?? "").trim();
  if (body.instructor_id !== undefined) payload.instructor_id = body.instructor_id || null;
  if (body.is_featured !== undefined) payload.is_featured = Boolean(body.is_featured);
  return payload;
}

function validate(payload) {
  if (!payload.title) return "Course title is required.";
  if (!payload.slug) return "Course slug is required.";
  if (!payload.department_id) return "Select a department.";
  if (payload.level && !allowedLevels.has(payload.level)) return "Select a valid course level.";
  if (payload.status && !allowedStatuses.has(payload.status)) return "Select a valid course status.";
  if (payload.price != null && (!Number.isFinite(payload.price) || payload.price < 0)) return "Price must be a valid positive number.";
  return null;
}

export async function GET() {
  const context = await getAdminContext();
  if (context.response) return context.response;
  const { data, error } = await context.supabase.from("courses").select("*, departments(name, slug)").order("created_at", { ascending: false });
  return NextResponse.json({ courses: data ?? [], error: error?.message ?? null }, { status: error ? 400 : 200 });
}

export async function POST(request) {
  const context = await getAdminContext();
  if (context.response) return context.response;
  const payload = coursePayload(await request.json());
  const validationError = validate(payload);
  if (validationError) return NextResponse.json({ error: validationError }, { status: 422 });
  if (payload.is_featured) {
    const { count } = await context.supabase.from("courses").select("id", { count: "exact", head: true }).eq("is_featured", true);
    if ((count ?? 0) >= 3) return NextResponse.json({ error: "You can feature a maximum of three homepage courses." }, { status: 409 });
  }
  const { data, error } = await context.supabase.from("courses").insert(payload).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  await context.supabase.from("audit_logs").insert({ actor_id: context.user.id, action: "course.created", entity_type: "course", entity_id: data.id, metadata: { title: data.title, status: data.status } });
  return NextResponse.json({ course: data }, { status: 201 });
}

export async function PATCH(request) {
  const context = await getAdminContext();
  if (context.response) return context.response;
  const body = await request.json();
  if (!body.id) return NextResponse.json({ error: "Course id is required." }, { status: 422 });
  const payload = coursePayload(body, true);
  const validationError = validate({ ...payload, title: payload.title ?? "existing", slug: payload.slug ?? "existing", department_id: payload.department_id ?? "existing" });
  if (validationError) return NextResponse.json({ error: validationError }, { status: 422 });
  if (payload.is_featured) {
    const { count } = await context.supabase.from("courses").select("id", { count: "exact", head: true }).eq("is_featured", true).neq("id", body.id);
    if ((count ?? 0) >= 3) return NextResponse.json({ error: "You can feature a maximum of three homepage courses." }, { status: 409 });
  }
  const { data, error } = await context.supabase.from("courses").update(payload).eq("id", body.id).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  await context.supabase.from("audit_logs").insert({ actor_id: context.user.id, action: data.status === "available" ? "course.published" : "course.updated", entity_type: "course", entity_id: data.id, metadata: payload });
  return NextResponse.json({ course: data });
}

export async function DELETE(request) {
  const context = await getAdminContext();
  if (context.response) return context.response;
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Course id is required." }, { status: 422 });
  const { error } = await context.supabase.from("courses").delete().eq("id", id);
  if (error) return NextResponse.json({ error: "Course could not be deleted. Remove dependent records first." }, { status: 409 });
  await context.supabase.from("audit_logs").insert({ actor_id: context.user.id, action: "course.deleted", entity_type: "course", entity_id: id });
  return NextResponse.json({ ok: true });
}
