import { BookOpen, ClipboardList, GraduationCap, Users } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

async function count(supabase, table, filters = {}) { let query = supabase.from(table).select("id", { count: "exact", head: true }); for (const [key, value] of Object.entries(filters)) query = query.eq(key, value); const result = await query; return result.count ?? 0; }

export default async function AdminPage() {
  const supabase = await createClient();
  const [students, published, preparing, instructors, enrolments, recentStudents, recentEnrolments] = await Promise.all([
    count(supabase, "profiles", { role: "student" }),
    count(supabase, "courses", { status: "available" }),
    supabase.from("courses").select("id", { count: "exact", head: true }).in("status", ["draft", "coming-soon"]),
    count(supabase, "profiles", { role: "instructor" }),
    count(supabase, "enrollments"),
    supabase.from("profiles").select("id, full_name, email, created_at").eq("role", "student").order("created_at", { ascending: false }).limit(5),
    supabase.from("enrollments").select("id, enrolled_at, enrollment_status, course:courses(title), student:profiles(full_name, email)").order("enrolled_at", { ascending: false }).limit(5),
  ]);
  const stats = [["Registered students", students, Users], ["Published courses", published, BookOpen], ["Courses in preparation", preparing.count ?? 0, BookOpen], ["Instructors", instructors, GraduationCap], ["Enrolments", enrolments, ClipboardList]];
  return <div><p className="text-sm font-semibold uppercase tracking-[0.18em] text-orange">Academy operations</p><h1 className="mt-2 text-3xl font-bold text-navy">Overview</h1><div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">{stats.map(([label, value, Icon]) => <div key={label} className="rounded-xl border border-navy/10 bg-white p-5"><Icon className="h-5 w-5 text-orange" /><p className="mt-5 text-3xl font-bold text-navy">{value}</p><p className="mt-1 text-xs text-ink/55">{label}</p></div>)}</div><div className="mt-8 grid gap-6 lg:grid-cols-2"><section className="rounded-xl border border-navy/10 bg-white p-6"><h2 className="font-semibold text-navy">Recent student registrations</h2>{recentStudents.data?.length ? <ul className="mt-4 divide-y divide-navy/8">{recentStudents.data.map((student) => <li key={student.id} className="flex items-center justify-between gap-4 py-3"><div><p className="text-sm font-medium text-navy">{student.full_name || "Unnamed student"}</p><p className="text-xs text-ink/55">{student.email}</p></div><time className="text-xs text-ink/45">{new Date(student.created_at).toLocaleDateString()}</time></li>)}</ul> : <p className="mt-6 text-sm text-ink/55">No student registrations yet.</p>}</section><section className="rounded-xl border border-navy/10 bg-white p-6"><h2 className="font-semibold text-navy">Recent enrolments</h2>{recentEnrolments.data?.length ? <ul className="mt-4 divide-y divide-navy/8">{recentEnrolments.data.map((enrolment) => <li key={enrolment.id} className="py-3"><p className="text-sm font-medium text-navy">{enrolment.course?.title || "Course unavailable"}</p><p className="mt-1 text-xs text-ink/55">{enrolment.student?.full_name || enrolment.student?.email || "Student"} · {enrolment.enrollment_status}</p></li>)}</ul> : <p className="mt-6 text-sm text-ink/55">No enrolments yet.</p>}</section></div></div>;
}
