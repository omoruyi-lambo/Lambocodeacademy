import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { CourseGrid } from "@/components/course/CourseGrid";
import { ArrowRight } from "lucide-react";
import { getDatabaseCourses } from "@/lib/data/courses-server";

export async function PopularCourses() {
  const { courses } = await getDatabaseCourses({ limit: 3 });
  return <section className="bg-white" aria-labelledby="featured-courses"><Container className="py-20 lg:py-28"><div className="flex flex-col justify-between gap-6 border-b border-navy/10 pb-8 sm:flex-row sm:items-end"><div><p className="text-sm font-semibold uppercase tracking-[0.2em] text-orange">Featured courses</p><h2 id="featured-courses" className="mt-3 text-3xl font-bold tracking-tight text-navy sm:text-5xl">Start with a direction.</h2><p className="mt-4 max-w-xl text-sm leading-7 text-ink/65">Explore the first courses in the academy catalogue. Lessons are being prepared and each course will open for enrolment when ready.</p></div><Button href="/courses" variant="outline">View all courses <ArrowRight className="h-4 w-4" /></Button></div><CourseGrid courses={courses} className="mt-10" /></Container></section>;
}
