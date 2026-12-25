import { Container } from "@/components/ui/Container";
import { CatalogueClient } from "@/components/course/CatalogueClient";
import { getDatabaseCourses } from "@/lib/data/courses-server";
import { CATEGORIES, LEVELS, STATUSES, SORT_OPTIONS } from "@/lib/data/categories";

export const metadata = {
  title: "Courses",
  description:
    "Browse all Lambo Code Academy technology courses. Filter by category and skill level, compare prices in NGN or USD and enroll today.",
};

export default async function CoursesPage() {
  const { courses, error } = await getDatabaseCourses();
  return (
    <div className="bg-surface min-h-screen">
      {/* Page header */}
      <div className="bg-white border-b border-navy/10">
        <Container className="py-10 lg:py-14">
          <p className="text-sm font-semibold uppercase tracking-wide text-orange">
            Our courses
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-navy sm:text-4xl">
            Explore Our Courses
          </h1>
          <p className="mt-3 max-w-2xl text-ink/70">
            Explore the academy’s initial learning catalogue across AI, software development and digital design.
          </p>
        </Container>
      </div>

      <CatalogueClient courses={courses} categories={CATEGORIES} levels={LEVELS} statuses={STATUSES} sortOptions={SORT_OPTIONS} error={error} />
    </div>
  );
}
