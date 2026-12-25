import { createClient } from "@/lib/supabase/server";
import { CourseManager } from "@/components/admin/CourseManager";

export default async function AdminCoursesPage() {
  const supabase = await createClient();
  const [{ data: courses }, { data: departments }] = await Promise.all([
    supabase.from("courses").select("*, departments(name, slug)").order("created_at", { ascending: false }),
    supabase.from("departments").select("id, name").order("name"),
  ]);
  return <CourseManager initialCourses={courses ?? []} departments={departments ?? []} />;
}
