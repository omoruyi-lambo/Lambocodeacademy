import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  const body = await request.json();
  if (!body.lesson_id) return NextResponse.json({ error: "lesson_id is required." }, { status: 422 });
  const { data: lesson } = await supabase.from("lessons").select("id, course_id, is_published, course:courses(status)").eq("id", body.lesson_id).maybeSingle();
  if (!lesson) return NextResponse.json({ error: "Lesson not found." }, { status: 404 });
  const { data: enrollment } = await supabase.from("enrollments").select("id, enrollment_status").eq("student_id", user.id).eq("course_id", lesson.course_id).in("enrollment_status", ["enrolled", "completed"]).maybeSingle();
  if (!enrollment || !lesson.is_published || lesson.course?.status !== "available") return NextResponse.json({ error: "You are not allowed to update this lesson." }, { status: 403 });
  const completed = Boolean(body.completed);
  const { data, error } = await supabase.from("lesson_progress").upsert({ student_id: user.id, lesson_id: body.lesson_id, completed, last_position: Math.max(0, Number(body.last_position) || 0), last_watched_at: new Date().toISOString(), updated_at: new Date().toISOString() }, { onConflict: "student_id,lesson_id" }).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  let courseCompleted = enrollment.enrollment_status === "completed";
  if (completed && enrollment.enrollment_status === "enrolled") {
    const [{ count: total }, { count: done }] = await Promise.all([
      supabase.from("lessons").select("id", { count: "exact", head: true }).eq("course_id", lesson.course_id).eq("is_published", true),
      supabase.from("lesson_progress").select("lesson_id", { count: "exact", head: true }).eq("student_id", user.id).eq("completed", true).in("lesson_id", (await supabase.from("lessons").select("id").eq("course_id", lesson.course_id).eq("is_published", true)).data?.map((item) => item.id) || ["00000000-0000-0000-0000-000000000000"]),
    ]);
    if (total && done === total) {
      const admin = createAdminClient();
      const { error: completionError } = await admin.from("enrollments").update({ enrollment_status: "completed", completed_at: new Date().toISOString() }).eq("id", enrollment.id).eq("student_id", user.id);
      if (!completionError) courseCompleted = true;
    }
  }
  return NextResponse.json({ progress: data, courseCompleted });
}
