import { NextResponse } from "next/server";
import { getInstructorContext } from "@/lib/auth/instructor-api";

export async function GET() {
  const context = await getInstructorContext();
  if (context.response) return context.response;
  const { supabase, user } = context;
  const [{ data: primaryCourses }, { data: assignments }] = await Promise.all([
    supabase.from("courses").select("id, title, slug, status, instructor_id").eq("instructor_id", user.id),
    supabase.from("instructor_course_assignments").select("course_id").eq("instructor_id", user.id),
  ]);
  const assignedIds = [...new Set([...(primaryCourses ?? []).map((course) => course.id), ...(assignments ?? []).map((assignment) => assignment.course_id)])];
  const { data: courses } = assignedIds.length ? await supabase.from("courses").select("id, title, slug, status, instructor_id").in("id", assignedIds) : { data: [] };
  const courseIds = (courses ?? []).map((course) => course.id);
  if (!courseIds.length) return NextResponse.json({ courses: [], stats: { assigned: 0, published: 0, drafts: 0, students: 0, pendingSubmissions: 0 } });
  const [{ count: students }, { count: pendingSubmissions }] = await Promise.all([
    supabase.from("enrollments").select("id", { count: "exact", head: true }).in("course_id", courseIds).in("enrollment_status", ["enrolled", "completed"]),
    supabase.from("assignment_submissions").select("id", { count: "exact", head: true }).eq("status", "submitted").in("assignment_id", (await supabase.from("assignments").select("id").in("course_id", courseIds)).data?.map((row) => row.id) ?? ["00000000-0000-0000-0000-000000000000"]),
  ]);
  return NextResponse.json({ courses: courses ?? [], stats: { assigned: courseIds.length, published: courses.filter((course) => course.status === "available").length, drafts: courses.filter((course) => course.status !== "available").length, students: students ?? 0, pendingSubmissions: pendingSubmissions ?? 0 } });
}
