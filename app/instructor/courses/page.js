import Link from "next/link";
import { getInstructorContext } from "@/lib/auth/instructor-api";

export default async function InstructorCoursesPage() {
  const { supabase, user } = await getInstructorContext();
  const [{ data: primary }, { data: assigned }] = await Promise.all([supabase.from("courses").select("id, title, slug, status, description").eq("instructor_id", user.id), supabase.from("instructor_course_assignments").select("course_id, permission_level").eq("instructor_id", user.id)]);
  const ids = [...new Set([...(primary ?? []).map((row) => row.id), ...(assigned ?? []).map((row) => row.course_id)])];
  const { data: courses } = ids.length ? await supabase.from("courses").select("id, title, slug, status, description").in("id", ids).order("title") : { data: [] };
  return <div><p className="text-sm font-semibold uppercase tracking-[0.18em] text-orange">Teaching</p><h1 className="mt-2 text-3xl font-bold text-navy">My courses</h1><div className="mt-8 grid gap-5 md:grid-cols-2">{courses?.length ? courses.map((course) => <article key={course.id} className="rounded-xl border border-navy/10 bg-white p-6"><span className="text-xs font-semibold uppercase tracking-wider text-ink/45">{course.status}</span><h2 className="mt-2 text-xl font-bold text-navy">{course.title}</h2><p className="mt-3 text-sm leading-6 text-ink/60">{course.description}</p><Link href={`/instructor/courses/${course.id}`} className="mt-5 inline-flex rounded-lg bg-orange px-4 py-2 text-sm font-semibold text-white">Open course</Link></article>) : <p className="rounded-xl border border-dashed border-navy/20 bg-white p-10 text-sm text-ink/55">No courses have been assigned yet.</p>}</div></div>;
}
