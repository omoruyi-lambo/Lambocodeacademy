import { getInstructorContext } from "@/lib/auth/instructor-api";

export default async function InstructorStudentsPage() {
  const { supabase, user } = await getInstructorContext();
  const { data: primary } = await supabase.from("courses").select("id").eq("instructor_id", user.id);
  const { data: assigned } = await supabase.from("instructor_course_assignments").select("course_id").eq("instructor_id", user.id);
  const ids = [...new Set([...(primary ?? []).map((row) => row.id), ...(assigned ?? []).map((row) => row.course_id)])];
  const { data: enrolments } = ids.length ? await supabase.from("enrollments").select("course_id, enrolled_at, course:courses(title), student:profiles(full_name, display_name)").in("course_id", ids).in("enrollment_status", ["enrolled", "completed"]).order("enrolled_at", { ascending: false }) : { data: [] };
  return <div><p className="text-sm font-semibold uppercase tracking-[0.18em] text-orange">Learners</p><h1 className="mt-2 text-3xl font-bold text-navy">Students</h1><p className="mt-2 text-sm text-ink/60">Only students enrolled in your assigned courses are shown.</p><div className="mt-8 overflow-hidden rounded-xl border border-navy/10 bg-white divide-y divide-navy/8">{enrolments?.length ? enrolments.map((row, index) => <div key={`${row.course_id}-${index}`} className="flex items-center justify-between gap-4 p-5"><div><p className="font-medium text-navy">{row.student?.display_name || row.student?.full_name || "Student"}</p><p className="mt-1 text-sm text-ink/55">{row.course?.title}</p></div><span className="text-xs text-ink/45">Enrolled {new Date(row.enrolled_at).toLocaleDateString()}</span></div>) : <p className="p-10 text-center text-sm text-ink/55">No enrolled students yet.</p>}</div></div>;
}
