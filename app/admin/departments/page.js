import { createClient } from "@/lib/supabase/server";
import { DepartmentManager } from "@/components/admin/DepartmentManager";

export default async function AdminDepartmentsPage() {
  const supabase = await createClient();
  const { data } = await supabase.from("departments").select("*").order("created_at", { ascending: true });
  return <DepartmentManager initialDepartments={data ?? []} />;
}
