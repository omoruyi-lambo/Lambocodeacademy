import { NextResponse } from "next/server";
import { getInstructorContext } from "@/lib/auth/instructor-api";

export async function GET() {
  const context = await getInstructorContext();
  if (context.response) return context.response;
  const { data, error } = await context.supabase.from("assignment_submissions").select("id, assignment_id, student_id, submission_text, submission_url, file_name, submitted_at, status, marks, feedback, reviewed_at, assignment:assignments(id, title, course_id, max_marks), student:profiles(id, full_name, display_name)").order("submitted_at", { ascending: false });
  return NextResponse.json({ submissions: data ?? [], error: error?.message ?? null }, { status: error ? 400 : 200 });
}

export async function PATCH(request) {
  const context = await getInstructorContext();
  if (context.response) return context.response;
  const body = await request.json();
  if (!body.id) return NextResponse.json({ error: "Submission id is required." }, { status: 422 });
  const payload = {};
  if (["submitted", "under_review", "resubmission_required", "graded"].includes(body.status)) payload.status = body.status;
  if (body.marks !== undefined) { const marks = Number(body.marks); if (!Number.isFinite(marks) || marks < 0) return NextResponse.json({ error: "Marks must be zero or higher." }, { status: 422 }); payload.marks = marks; }
  if (body.feedback !== undefined) payload.feedback = String(body.feedback).slice(0, 10000);
  if (["graded", "resubmission_required"].includes(payload.status)) { payload.reviewed_by = context.user.id; payload.reviewed_at = new Date().toISOString(); }
  const { data, error } = await context.supabase.from("assignment_submissions").update(payload).eq("id", body.id).select().single();
  if (error) return NextResponse.json({ error: "Could not update submission." }, { status: 400 });
  return NextResponse.json({ submission: data });
}
