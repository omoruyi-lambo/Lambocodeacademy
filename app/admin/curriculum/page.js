import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

export default async function CurriculumPage() {
  const supabase = await createClient();
  const { data: courses } = await supabase.from("courses").select("id, title, status, departments(name)").order("title");
  return <div><p className="text-sm font-semibold uppercase tracking-[0.18em] text-orange">Course content</p><h1 className="mt-2 text-3xl font-bold text-navy">Lessons & curriculum</h1><p className="mt-2 text-sm text-ink/60">Build modules and lessons without inventing content or durations.</p><div className="mt-8 overflow-hidden rounded-xl border border-navy/10 bg-white divide-y divide-navy/8">{courses?.length ? courses.map((course) => <Link key={course.id} href={`/admin/curriculum/${course.id}`} className="flex items-center justify-between gap-4 p-5 hover:bg-surface"><div><p className="font-semibold text-navy">{course.title}</p><p className="mt-1 text-xs text-ink/55">{course.departments?.name} · {course.status}</p></div><ArrowRight className="h-4 w-4 text-orange" /></Link>) : <p className="p-10 text-center text-sm text-ink/55">No courses yet.</p>}</div></div>;
}
