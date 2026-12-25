"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { formatCurrency } from "@/lib/utils/format";
import { getCategoryLabel } from "@/lib/data/categories";
import { siteConfig } from "@/lib/config/site";
import { cn } from "@/lib/utils/cn";

function CurrencyToggle({ value, onChange }) {
  return (
    <div
      className="inline-flex rounded-lg border border-navy/15 bg-surface p-1"
      role="group"
      aria-label="Display prices in"
    >
      {siteConfig.currencies.map((c) => (
        <button
          key={c}
          type="button"
          onClick={() => onChange(c)}
          aria-pressed={value === c}
          className={cn(
            "rounded-md px-4 py-1.5 text-sm font-medium transition-colors",
            value === c
              ? "bg-navy text-white"
              : "text-navy/60 hover:text-navy",
          )}
        >
          {c}
        </button>
      ))}
    </div>
  );
}

export function PricingCourseList({ courses }) {
  const [currency, setCurrency] = useState(siteConfig.defaultCurrency);

  if (!courses?.length) {
    return (
      <p className="mt-8 text-center text-sm text-ink/50">
        No published courses available yet. Check back soon.
      </p>
    );
  }

  return (
    <div className="mt-8">
      <div className="mb-6 flex justify-end">
        <CurrencyToggle value={currency} onChange={setCurrency} />
      </div>

      <div className="overflow-hidden rounded-xl border border-navy/10 bg-white">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-navy/8 bg-surface">
              <th
                scope="col"
                className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-ink/50"
              >
                Course
              </th>
              <th
                scope="col"
                className="hidden px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-ink/50 sm:table-cell"
              >
                Level
              </th>
              <th
                scope="col"
                className="px-5 py-3.5 text-right text-xs font-semibold uppercase tracking-wide text-ink/50"
              >
                Price ({currency})
              </th>
              <th scope="col" className="px-5 py-3.5">
                <span className="sr-only">View</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-navy/6">
            {courses.map((course) => {
              const amount = course.price?.[currency];
              const categoryLabel = getCategoryLabel(course.category);
              return (
                <tr key={course.id} className="hover:bg-surface/50">
                  <td className="px-5 py-4">
                    <p className="font-semibold text-navy">{course.title}</p>
                    {categoryLabel && (
                      <p className="mt-0.5 text-xs text-ink/50">
                        {categoryLabel}
                      </p>
                    )}
                  </td>
                  <td className="hidden px-5 py-4 sm:table-cell">
                    {course.level && (
                      <Badge variant="accent">{course.level}</Badge>
                    )}
                  </td>
                  <td className="px-5 py-4 text-right">
                    {amount != null ? (
                      <span className="font-bold text-navy">
                        {formatCurrency(amount, currency)}
                      </span>
                    ) : (
                      <span className="text-ink/40">—</span>
                    )}
                  </td>
                  <td className="px-5 py-4 text-right">
                    <Link
                      href={`/courses/${course.slug}`}
                      className="inline-flex items-center gap-1 font-medium text-orange hover:text-orange-dark"
                    >
                      View
                      <ArrowRight
                        className="h-3.5 w-3.5"
                        aria-hidden="true"
                      />
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <p className="mt-3 text-center text-xs text-ink/40">
        Prices are placeholder values and may be updated before launch. Each
        NGN and USD price is set independently.
      </p>
    </div>
  );
}
