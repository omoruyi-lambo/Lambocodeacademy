import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export async function getInstructorContext() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user || !user.email_confirmed_at) return { response: NextResponse.json({ error: "Verified authentication required." }, { status: 401 }) };
  const { data: profile } = await supabase.from("profiles").select("id, full_name, display_name, email, avatar_url, bio, portfolio_url, phone, country, role, is_suspended").eq("id", user.id).maybeSingle();
  const { data: instructor } = await supabase.from("instructor_profiles").select("expertise, professional_experience, approval_status, approved_at, deactivated_at").eq("id", user.id).maybeSingle();
  if (!profile || profile.role !== "instructor" || profile.is_suspended || instructor?.deactivated_at) return { response: NextResponse.json({ error: "Instructor access is not active." }, { status: 403 }) };
  return { supabase, user, profile, instructor };
}

export function badRequest(message) { return NextResponse.json({ error: message }, { status: 422 }); }

export async function requireInstructorContext() {
  const context = await getInstructorContext();
  if (context.response) redirect("/login?redirect=/instructor");
  return context;
}
