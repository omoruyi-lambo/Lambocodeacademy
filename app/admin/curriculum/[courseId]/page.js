import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { CurriculumManager } from "@/components/admin/CurriculumManager";

export default async function AdminCurriculumCoursePage({ params }) {
  const { courseId } = await params;
  const supabase = await createClient();
  const { data: course } = await supabase.from("courses").select("id, title").eq("id", courseId).single();
  if (!course) notFound();
  const [{ data: modules }, { data: lessons }] = await Promise.all([
    supabase.from("course_modules").select("*").eq("course_id", courseId).order("module_order"),
    supabase.from("lessons").select("*").eq("course_id", courseId).order("lesson_order"),
  ]);
  const initialModules = (modules ?? []).map((module) => ({ ...module, lessons: (lessons ?? []).filter((lesson) => lesson.module_id === module.id) }));
  return <CurriculumManager course={course} initialModules={initialModules} />;
}
