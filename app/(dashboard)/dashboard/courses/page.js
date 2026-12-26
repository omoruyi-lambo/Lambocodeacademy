import { requireAuth } from "@/lib/auth/index";
import { getStudentContext, getStudentEnrollments } from "@/lib/data/student-server";
import { MyLearningClient } from "@/components/student/MyLearningClient";

export default async function MyCoursesPage() { const user = await requireAuth("/dashboard/courses"); const { supabase } = await getStudentContext(); const courses = await getStudentEnrollments(supabase, user.id); return <div><p className="text-sm font-semibold uppercase tracking-[0.18em] text-orange">Your learning</p><h1 className="mt-2 text-3xl font-bold text-navy">My Learning</h1><p className="mt-2 text-sm text-ink/60">Continue your enrolled courses and keep track of your real lesson progress.</p><MyLearningClient courses={courses} /></div>; }
