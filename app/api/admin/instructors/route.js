import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getAdminContext } from "@/lib/auth/admin-api";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i;

export async function GET() {
  const context = await getAdminContext();
  if (context.response) return context.response;
  const { data, error } = await context.supabase.from("profiles").select("id, full_name, display_name, email, avatar_url, bio, portfolio_url, created_at, is_suspended, instructor_profiles(expertise, professional_experience, approval_status, approved_at, deactivated_at), instructor_course_assignments(course_id, permission_level, courses(id, title))").eq("role", "instructor").order("created_at", { ascending: false });
  const { data: invitations } = await context.supabase.from("instructor_invitations").select("id, email, status, expires_at, created_at").order("created_at", { ascending: false });
  return NextResponse.json({ instructors: data ?? [], invitations: invitations ?? [], error: error?.message ?? null }, { status: error ? 400 : 200 });
}

export async function POST(request) {
  const context = await getAdminContext();
  if (context.response) return context.response;
  const body = await request.json();
  const email = String(body?.email ?? "").trim().normalize("NFKC").toLowerCase();
  if (!emailPattern.test(email) || email.length > 254) return NextResponse.json({ error: "Enter a valid email address." }, { status: 422 });
  const admin = createAdminClient();
  const { data: existing } = await context.supabase.from("instructor_invitations").select("id").eq("email", email).eq("status", "pending").maybeSingle();
  if (existing) return NextResponse.json({ error: "An active invitation already exists for this email." }, { status: 409 });
  const { data: invitation, error } = await context.supabase.from("instructor_invitations").insert({ email, invited_by: context.user.id }).select().single();
  if (error) return NextResponse.json({ error: "Could not create invitation." }, { status: 400 });
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || new URL(request.url).origin;
  const invited = await admin.auth.admin.inviteUserByEmail(email, { redirectTo: `${siteUrl}/auth/callback?next=/instructor` });
  if (invited.error) {
    await context.supabase.from("instructor_invitations").delete().eq("id", invitation.id);
    return NextResponse.json({ error: "Could not send instructor invitation." }, { status: 502 });
  }
  await context.supabase.from("audit_logs").insert({ actor_id: context.user.id, action: "instructor.invited", entity_type: "instructor_invitation", entity_id: invitation.id, metadata: {} });
  return NextResponse.json({ invitation: { id: invitation.id, email, status: "pending" } }, { status: 201 });
}

export async function PATCH(request) {
  const context = await getAdminContext();
  if (context.response) return context.response;
  const body = await request.json();
  const action = String(body?.action || "");
  const id = String(body?.id || "");
  if (!id) return NextResponse.json({ error: "Instructor id is required." }, { status: 422 });
  if (!["approve", "reject", "suspend", "reactivate", "assign", "unassign"].includes(action)) return NextResponse.json({ error: "Invalid instructor action." }, { status: 422 });
  if (["assign", "unassign"].includes(action)) {
    if (!body.course_id) return NextResponse.json({ error: "Course id is required." }, { status: 422 });
    if (action === "assign") {
      const { error } = await context.supabase.from("instructor_course_assignments").upsert({ instructor_id: id, course_id: body.course_id, permission_level: body.permission_level === "viewer" ? "viewer" : "editor", assigned_by: context.user.id }, { onConflict: "instructor_id,course_id" });
      if (error) return NextResponse.json({ error: "Could not assign course." }, { status: 400 });
    } else {
      const { error } = await context.supabase.from("instructor_course_assignments").delete().eq("instructor_id", id).eq("course_id", body.course_id);
      if (error) return NextResponse.json({ error: "Could not remove course assignment." }, { status: 400 });
    }
    return NextResponse.json({ ok: true });
  }
  const profileUpdate = action === "suspend" ? { is_suspended: true } : action === "reactivate" ? { is_suspended: false } : {};
  if (Object.keys(profileUpdate).length) await context.supabase.from("profiles").update(profileUpdate).eq("id", id);
  const status = action === "approve" ? "approved" : action === "reject" ? "rejected" : undefined;
  if (status) await context.supabase.from("instructor_profiles").upsert({ id, approval_status: status, approved_by: status === "approved" ? context.user.id : null, approved_at: status === "approved" ? new Date().toISOString() : null });
  if (action === "suspend" || action === "reactivate") await context.supabase.from("instructor_profiles").update({ deactivated_at: action === "suspend" ? new Date().toISOString() : null }).eq("id", id);
  await context.supabase.from("audit_logs").insert({ actor_id: context.user.id, action: `instructor.${action}`, entity_type: "profile", entity_id: id, metadata: {} });
  return NextResponse.json({ ok: true });
}
