import { NextResponse } from "next/server";
import { getAdminContext, slugify } from "@/lib/auth/admin-api";

export async function GET() {
  const context = await getAdminContext();
  if (context.response) return context.response;
  const { data, error } = await context.supabase.from("departments").select("*").order("created_at", { ascending: true });
  return NextResponse.json({ departments: data ?? [], error: error?.message ?? null }, { status: error ? 400 : 200 });
}

export async function POST(request) {
  const context = await getAdminContext();
  if (context.response) return context.response;
  const body = await request.json();
  const name = String(body.name ?? "").trim();
  if (!name) return NextResponse.json({ error: "Department name is required." }, { status: 422 });
  const payload = { name, slug: slugify(body.slug || name), description: String(body.description ?? "").trim(), image_url: body.image_url || null, is_active: body.is_active !== false };
  const { data, error } = await context.supabase.from("departments").insert(payload).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  await context.supabase.from("audit_logs").insert({ actor_id: context.user.id, action: "department.created", entity_type: "department", entity_id: data.id, metadata: { name } });
  return NextResponse.json({ department: data }, { status: 201 });
}

export async function PATCH(request) {
  const context = await getAdminContext();
  if (context.response) return context.response;
  const body = await request.json();
  if (!body.id) return NextResponse.json({ error: "Department id is required." }, { status: 422 });
  const payload = {};
  if (body.name !== undefined) payload.name = String(body.name).trim();
  if (body.slug !== undefined) payload.slug = slugify(body.slug);
  if (body.description !== undefined) payload.description = String(body.description).trim();
  if (body.image_url !== undefined) payload.image_url = body.image_url || null;
  if (body.is_active !== undefined) payload.is_active = Boolean(body.is_active);
  const { data, error } = await context.supabase.from("departments").update(payload).eq("id", body.id).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  await context.supabase.from("audit_logs").insert({ actor_id: context.user.id, action: "department.updated", entity_type: "department", entity_id: data.id, metadata: payload });
  return NextResponse.json({ department: data });
}

export async function DELETE(request) {
  const context = await getAdminContext();
  if (context.response) return context.response;
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Department id is required." }, { status: 422 });
  const { error } = await context.supabase.from("departments").delete().eq("id", id);
  if (error) return NextResponse.json({ error: "Department could not be deleted. Remove dependent courses first." }, { status: 409 });
  await context.supabase.from("audit_logs").insert({ actor_id: context.user.id, action: "department.deleted", entity_type: "department", entity_id: id });
  return NextResponse.json({ ok: true });
}
