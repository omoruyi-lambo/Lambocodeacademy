import { createClient } from "@/lib/supabase/server";

export async function getStudentContext() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { supabase, user: null, profile: null };
  const [{ data: profile }, { count: unreadNotifications }] = await Promise.all([
    supabase.from("profiles").select("id, full_name, display_name, email, avatar_url, phone, country, bio, date_of_birth, portfolio_url, role").eq("id", user.id).single(),
    supabase.from("notifications").select("id", { count: "exact", head: true }).eq("user_id", user.id).eq("is_read", false),
  ]);
  return { supabase, user, profile, unreadNotifications: unreadNotifications ?? 0 };
}

export async function getStudentEnrollments(supabase, userId) {
  const { data, error } = await supabase.from("enrollments").select("id, enrollment_status, enrolled_at, completed_at, course:courses(id, title, slug, thumbnail_url, department_id, instructor_id, departments(name, slug), instructor:profiles(full_name, display_name))").eq("student_id", userId).order("enrolled_at", { ascending: false });
  if (error) return [];
  const enrollments = data ?? [];
  const courseIds = enrollments.map((item) => item.course?.id).filter(Boolean);
  if (!courseIds.length) return enrollments.map((item) => ({ ...item, progress: 0, lessonCount: 0, completedLessons: 0, lastAccessedLesson: null }));
  const [{ data: lessons }, { data: progress }] = await Promise.all([
    supabase.from("lessons").select("id, course_id, title").in("course_id", courseIds).eq("is_published", true),
    supabase.from("lesson_progress").select("lesson_id, completed, last_watched_at").eq("student_id", userId),
  ]);
  return enrollments.map((item) => {
    const courseLessons = (lessons ?? []).filter((lesson) => lesson.course_id === item.course?.id);
    const courseProgress = (progress ?? []).filter((entry) => courseLessons.some((lesson) => lesson.id === entry.lesson_id));
    const completed = courseLessons.filter((lesson) => courseProgress.some((entry) => entry.lesson_id === lesson.id && entry.completed)).length;
    const lastProgress = [...courseProgress].sort((a, b) => new Date(b.last_watched_at || 0) - new Date(a.last_watched_at || 0))[0];
    const lastAccessedLesson = courseLessons.find((lesson) => lesson.id === lastProgress?.lesson_id) || null;
    return { ...item, progress: courseLessons.length ? Math.round((completed / courseLessons.length) * 100) : 0, lessonCount: courseLessons.length, completedLessons: completed, lastAccessedLesson };
  });
}
