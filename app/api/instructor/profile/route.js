import { NextResponse } from "next/server";
import { getInstructorContext } from "@/lib/auth/instructor-api";

export async function PATCH(request) {
  const context = await getInstructorContext();
  if (context.response) return context.response;
  const body = await request.json();
  const profilePayload = { full_name: String(body.full_name ?? "").trim().slice(0, 160), display_name: String(body.display_name ?? "").trim().slice(0, 160), bio: String(body.bio ?? "").trim().slice(0, 5000), portfolio_url: String(body.portfolio_url ?? "").trim().slice(0, 500), phone: String(body.phone ?? "").trim().slice(0, 50), country: String(body.country ?? "").trim().slice(0, 100) };
  if (profilePayload.full_name.length < 2) return NextResponse.json({ error: "Full name is required." }, { status: 422 });
  const expertise = Array.isArray(body.expertise) ? body.expertise.map((item) => String(item).trim()).filter(Boolean).slice(0, 20) : [];
  const { error } = await context.supabase.from("profiles").update(profilePayload).eq("id", context.user.id);
  if (error) return NextResponse.json({ error: "Could not update profile." }, { status: 400 });
  const { error: instructorError } = await context.supabase.from("instructor_profiles").update({ expertise, professional_experience: String(body.professional_experience ?? "").trim().slice(0, 10000) }).eq("id", context.user.id);
  if (instructorError) return NextResponse.json({ error: "Could not update instructor profile." }, { status: 400 });
  return NextResponse.json({ ok: true });
}
