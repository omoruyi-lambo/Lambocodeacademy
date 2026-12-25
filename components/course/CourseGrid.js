import { cn } from "@/lib/utils/cn";
import { CourseCard } from "./CourseCard";

/**
 * Responsive grid of course cards.
 * @param {{ courses: Array<object>, currency?: "NGN"|"USD", className?:string }} props
 */
export function CourseGrid({ courses, currency = "NGN", className }) {
  if (!courses?.length) return null;
  return (
    <div className={cn("grid gap-6 sm:grid-cols-2 lg:grid-cols-3", className)}>
      {courses.map((course) => (
        <CourseCard key={course.slug ?? course.title} course={course} currency={currency} />
      ))}
    </div>
  );
}
