import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireAuth } from "@/lib/auth/index";
import { createClient } from "@/lib/supabase/server";
import { LessonViewer } from "@/components/student/LessonViewer";

export const dynamic = "force-dynamic";

export default async function StudentCoursePage({ params, searchParams }) {
  const user = await requireAuth("/dashboard/courses");
  const { slug } = await params;
  const { lesson: requestedLessonId } = await searchParams;
  const supabase = await createClient();
  const { data: enrollment } = await supabase.from("enrollments").select("id, enrollment_status, course:courses(id, title, slug, description, departments(name))").eq("student_id", user.id).eq("course.slug", slug).in("enrollment_status", ["enrolled", "completed"]).maybeSingle();
  if (!enrollment?.course) notFound();
  const [{ data: modules }, { data: lessons }, { data: progress }] = await Promise.all([
    supabase.from("course_modules").select("id, title, description, module_order").eq("course_id", enrollment.course.id).order("module_order"),
    supabase.from("lessons").select("id, course_id, module_id, title, description, lesson_order, estimated_duration, is_published, is_free_preview, resources").eq("course_id", enrollment.course.id).eq("is_published", true).order("lesson_order"),
    supabase.from("lesson_progress").select("lesson_id, completed, last_position, last_watched_at").eq("student_id", user.id),
  ]);
  const lessonIds = (lessons ?? []).map((lesson) => lesson.id);
  const { data: resources } = lessonIds.length ? await supabase.from("lesson_resources").select("id, lesson_id, title, file_type, file_size").in("lesson_id", lessonIds) : { data: [] };
  const firstLesson = lessons?.find((lesson) => lesson.id === requestedLessonId) || lessons?.[0];
  const completedCount = (lessons ?? []).filter((lesson) => (progress ?? []).some((item) => item.lesson_id === lesson.id && item.completed)).length;
  const courseCompleted = enrollment.enrollment_status === "completed" || (lessons?.length > 0 && completedCount === lessons.length);
  return <div><Link href="/dashboard/courses" className="inline-flex items-center gap-2 text-sm text-ink/55 hover:text-navy"><ArrowLeft className="h-4 w-4" />My learning</Link><h1 className="mt-5 text-3xl font-bold text-navy">{enrollment.course.title}</h1><p className="mt-2 text-sm text-ink/60">{enrollment.course.departments?.name}</p>{courseCompleted && <div className="mt-6 rounded-xl border border-green-200 bg-green-50 p-5"><p className="font-semibold text-green-800">Course completed</p><p className="mt-1 text-sm text-green-700">You completed all published lessons in this course. You can still revisit any lesson below.</p><Link href="/dashboard/courses" className="mt-3 inline-flex text-sm font-semibold text-green-800 underline">Back to My Learning</Link></div>}{firstLesson ? <div className="mt-8"><LessonViewer course={enrollment.course} lessons={lessons ?? []} modules={modules ?? []} progress={progress ?? []} resources={resources ?? []} initialLessonId={firstLesson.id} /></div> : <div className="mt-8 rounded-xl border border-dashed border-navy/20 bg-white p-12 text-center"><h2 className="font-semibold text-navy">Lessons are being prepared</h2><p className="mt-2 text-sm text-ink/60">This course has no published lessons yet.</p></div>}</div>;
}
