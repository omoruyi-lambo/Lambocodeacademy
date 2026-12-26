import { createClient } from "@/lib/supabase/server";
import { InstructorManager } from "@/components/admin/InstructorManager";

export default async function AdminInstructorsPage() {
  const supabase = await createClient();
  const { data: courses } = await supabase.from("courses").select("id, title").order("title");
  return <InstructorManager courses={courses ?? []} />;
}
