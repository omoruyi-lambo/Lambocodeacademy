import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { SmartImage } from "@/components/ui/SmartImage";
import { formatCurrency } from "@/lib/utils/format";
import { getCategoryLabel } from "@/lib/data/categories";
import { cn } from "@/lib/utils/cn";

/**
 * Course card — displays thumbnail, category, level, title, summary,
 * selected-currency price, View Course link and Enroll Now button.
 *
 * Rules enforced:
 *   - Never renders if `course` is falsy.
 *   - Hides price row when the selected currency amount is unavailable.
 *   - Shows category label resolved from the category id.
 *
 * @param {{
 *   course: {
 *     slug: string, title: string, summary?: string,
 *     level?: string, category?: string,
 *     price?: { NGN: number, USD: number },
 *     thumbnail?: string
 *   },
 *   currency?: "NGN"|"USD",
 *   className?: string
 * }} props
 */
export function CourseCard({ course, currency = "NGN", className }) {
  if (!course) return null;
  const { slug, title, summary, level, category, price, thumbnail } = course;
  const amount = price?.[currency];
  const categoryLabel = category ? getCategoryLabel(category) : null;

  return (
    <Card
      className={cn(
        "group flex flex-col overflow-hidden transition-shadow duration-200 hover:shadow-md",
        className,
      )}
    >
      {/* Thumbnail */}
      <div className="relative aspect-[16/9] overflow-hidden bg-surface">
        <SmartImage
          src={thumbnail}
          alt={title ? `${title} course thumbnail` : "Course thumbnail"}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
          className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          fallback={
            <div className="flex h-full w-full items-center justify-center bg-surface">
              <span className="text-3xl text-navy/20" aria-hidden="true">
                &lt;/&gt;
              </span>
            </div>
          }
        />
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-5">
        {/* Badges row */}
        <div className="mb-3 flex flex-wrap gap-2">
          {categoryLabel ? (
            <Badge variant="default">{categoryLabel}</Badge>
          ) : null}
          {level ? (
            <Badge variant="accent">{level}</Badge>
          ) : null}
          <Badge variant="outline">{course.status === "available" ? "Available" : course.status === "draft" ? "Draft" : "Coming Soon"}</Badge>
        </div>

        <h3 className="text-base font-semibold leading-snug text-navy">{title}</h3>

        {summary ? (
          <p className="mt-2 line-clamp-2 text-sm text-ink/70">{summary}</p>
        ) : null}

        {/* Price + View Course */}
        <div className="mt-4 flex items-center justify-between gap-3">
          {amount != null ? (
            <span className="text-base font-bold text-navy">
              {formatCurrency(amount, currency)}
            </span>
          ) : (
            <span className="text-sm font-medium text-ink/50">Price to be announced</span>
          )}
          <Link
            href={`/courses/${slug}`}
            className="inline-flex items-center gap-1 text-sm font-medium text-orange transition-colors hover:text-orange-dark"
          >
            View course
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {/* Enroll Now */}
        <div className="mt-3"><Button href={`/courses/${slug}`} variant="outline" size="sm" className="w-full">View course</Button></div>
      </div>
    </Card>
  );
}
