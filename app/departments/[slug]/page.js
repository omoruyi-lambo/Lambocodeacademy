import { notFound } from "next/navigation";
import { Container } from "@/components/ui/Container";
import { CourseGrid } from "@/components/course/CourseGrid";
import { getDatabaseCourses } from "@/lib/data/courses-server";
import { getCategoryLabel, CATEGORIES } from "@/lib/data/categories";

export const dynamic = "force-dynamic";

export function generateStaticParams() { return CATEGORIES.map(({ id }) => ({ slug: id })); }
export async function generateMetadata({ params }) { const { slug } = await params; return { title: getCategoryLabel(slug), description: `Explore ${getCategoryLabel(slug)} courses at Lambo Code Academy.` }; }

export default async function DepartmentPage({ params }) {
  const { slug } = await params;
  const category = CATEGORIES.find((item) => item.id === slug);
  if (!category) notFound();
  const { courses, error } = await getDatabaseCourses({ category: slug });
  return <div className="min-h-screen bg-surface"><section className="bg-navy text-white"><Container className="py-16 lg:py-24"><p className="text-sm font-semibold uppercase tracking-[0.2em] text-orange">Department</p><h1 className="mt-4 max-w-3xl text-4xl font-bold tracking-tight sm:text-6xl">{category.label}</h1><p className="mt-5 max-w-2xl text-lg leading-8 text-white/70">Explore the initial courses in this learning path. Each course is currently marked Coming Soon until its lessons are ready for enrolment.</p></Container></section><Container className="py-12 lg:py-16"><div className="mb-8 flex items-end justify-between gap-4"><div><p className="text-sm text-ink/55">{courses.length} courses in this department</p><h2 className="mt-2 text-2xl font-bold text-navy">Course catalogue</h2></div></div>{error ? <div className="rounded-2xl border border-orange/20 bg-orange/5 p-8 text-center text-sm text-ink/65">{error}</div> : <CourseGrid courses={courses} />}</Container></div>;
}
