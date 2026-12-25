"use client";

import { useState, useMemo, useId } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { CourseCard } from "@/components/course/CourseCard";
import { cn } from "@/lib/utils/cn";
import { applyFilters, countActiveFilters } from "@/lib/utils/courses";
import { siteConfig } from "@/lib/config/site";

/* ─── small sub-components ───────────────────────────────────────────── */

function CurrencyToggle({ value, onChange }) {
  return (
    <div
      className="inline-flex rounded-lg border border-navy/15 bg-white p-1"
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
            "rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
            value === c
              ? "bg-navy text-white"
              : "text-navy/70 hover:text-navy",
          )}
        >
          {c}
        </button>
      ))}
    </div>
  );
}

function FilterChip({ label, active, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-full border px-3 py-1 text-sm font-medium transition-colors",
        active
          ? "border-navy bg-navy text-white"
          : "border-navy/15 bg-white text-ink/70 hover:border-navy/40 hover:text-navy",
      )}
    >
      {label}
    </button>
  );
}

function SkeletonCard() {
  return (
    <div className="rounded-xl border border-navy/10 bg-white shadow-sm overflow-hidden animate-pulse">
      <div className="aspect-[16/9] bg-navy/5" />
      <div className="p-5 space-y-3">
        <div className="h-4 w-24 rounded bg-navy/8" />
        <div className="h-5 w-3/4 rounded bg-navy/8" />
        <div className="h-3 w-full rounded bg-navy/5" />
        <div className="h-3 w-5/6 rounded bg-navy/5" />
        <div className="mt-4 h-9 w-full rounded-lg bg-navy/8" />
      </div>
    </div>
  );
}

function EmptyState({ hasFilters, onClear }) {
  return (
    <div className="col-span-full flex flex-col items-center py-20 text-center">
      <span
        className="flex h-16 w-16 items-center justify-center rounded-full bg-navy/8 text-2xl"
        aria-hidden="true"
      >
        🔍
      </span>
      <h2 className="mt-4 text-lg font-semibold text-navy">No courses found</h2>
      <p className="mt-2 max-w-sm text-sm text-ink/60">
        {hasFilters
          ? "No courses match your current filters. Try a different combination or clear the filters."
          : "No courses are available right now. Check back soon."}
      </p>
      {hasFilters && (
        <button
          type="button"
          onClick={onClear}
          className="mt-5 inline-flex items-center gap-2 rounded-lg border border-navy/20 px-4 py-2 text-sm font-medium text-navy hover:bg-navy/5"
        >
          <X className="h-4 w-4" />
          Clear filters
        </button>
      )}
    </div>
  );
}

/* ─── main component ─────────────────────────────────────────────────── */

const DEFAULT_FILTERS = {
  search: "",
  category: "all",
  level: "all",
  status: "all",
  sort: "newest",
};

export function CatalogueClient({ courses, categories, levels, statuses = [], sortOptions, error }) {
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [currency, setCurrency] = useState(siteConfig.defaultCurrency);
  const [showFilters, setShowFilters] = useState(false);
  const searchId = useId();

  const set = (key) => (value) =>
    setFilters((prev) => ({ ...prev, [key]: value }));

  const clearFilters = () => setFilters(DEFAULT_FILTERS);

  const activeFilterCount = useMemo(
    () => countActiveFilters(filters),
    [filters],
  );

  const results = useMemo(
    () => applyFilters(courses, { ...filters, currency }),
    [courses, filters, currency],
  );

  const hasFilters =
    filters.search !== "" ||
    filters.category !== "all" ||
    filters.level !== "all" || filters.status !== "all";

  return (
    <Container className="py-8 lg:py-12">
      {/* ── toolbar ── */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <label htmlFor={searchId} className="sr-only">
            Search courses
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/40"
            aria-hidden="true"
          />
          <input
            id={searchId}
            type="search"
            value={filters.search}
            onChange={(e) => set("search")(e.target.value)}
            placeholder="Search courses…"
            className="h-10 w-full rounded-lg border border-navy/15 bg-white pl-9 pr-4 text-sm text-ink placeholder:text-ink/40 focus:border-orange focus:outline-none focus:ring-2 focus:ring-orange/30"
          />
          {filters.search && (
            <button
              type="button"
              onClick={() => set("search")("")}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-ink/40 hover:text-ink"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-3">
          {/* Currency toggle */}
          <CurrencyToggle value={currency} onChange={setCurrency} />

          {/* Sort */}
          <select
            value={filters.sort}
            onChange={(e) => set("sort")(e.target.value)}
            aria-label="Sort courses"
            className="h-10 rounded-lg border border-navy/15 bg-white px-3 text-sm text-ink focus:border-orange focus:outline-none focus:ring-2 focus:ring-orange/30"
          >
            {sortOptions.map((o) => (
              <option key={o.id} value={o.id}>
                {o.label}
              </option>
            ))}
          </select>

          {/* Mobile filter toggle */}
          <button
            type="button"
            onClick={() => setShowFilters((v) => !v)}
            aria-expanded={showFilters}
            aria-label="Toggle filters"
            className={cn(
              "flex h-10 items-center gap-2 rounded-lg border px-3 text-sm font-medium transition-colors lg:hidden",
              activeFilterCount > 0
                ? "border-navy bg-navy text-white"
                : "border-navy/15 bg-white text-navy hover:border-navy/30",
            )}
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
            {activeFilterCount > 0 && (
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-orange text-xs text-white">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>
      </div>

      <div className="mt-6 flex gap-8">
        {/* ── sidebar filters (desktop always, mobile conditional) ── */}
        <aside
          className={cn(
            "w-56 shrink-0",
            showFilters ? "block" : "hidden lg:block",
          )}
          aria-label="Filter courses"
        >
          <div className="sticky top-20 space-y-6">
            {/* Category */}
            <div>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-xs font-semibold uppercase tracking-wide text-ink/50">
                  Category
                </h2>
                {filters.category !== "all" && (
                  <button
                    type="button"
                    onClick={() => set("category")("all")}
                    className="text-xs text-orange hover:text-orange-dark"
                  >
                    Clear
                  </button>
                )}
              </div>
              <div className="space-y-1">
                <FilterChip
                  label="All categories"
                  active={filters.category === "all"}
                  onClick={() => set("category")("all")}
                />
                {categories.map((cat) => (
                  <FilterChip
                    key={cat.id}
                    label={cat.label}
                    active={filters.category === cat.id}
                    onClick={() => set("category")(cat.id)}
                  />
                ))}
              </div>
            </div>

            {/* Level */}
            <div>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-xs font-semibold uppercase tracking-wide text-ink/50">
                  Skill level
                </h2>
                {filters.level !== "all" && (
                  <button
                    type="button"
                    onClick={() => set("level")("all")}
                    className="text-xs text-orange hover:text-orange-dark"
                  >
                    Clear
                  </button>
                )}
              </div>
              <div className="space-y-1">
                <FilterChip
                  label="All levels"
                  active={filters.level === "all"}
                  onClick={() => set("level")("all")}
                />
                {levels.map((l) => (
                  <FilterChip
                    key={l}
                    label={l}
                    active={filters.level === l}
                    onClick={() => set("level")(l)}
                  />
                ))}
              </div>
            </div>

            {/* Clear all */}
            <div>
              <div className="mb-3 flex items-center justify-between"><h2 className="text-xs font-semibold uppercase tracking-wide text-ink/50">Availability</h2>{filters.status !== "all" && <button type="button" onClick={() => set("status")("all")} className="text-xs text-orange">Clear</button>}</div>
              <div className="space-y-1"><FilterChip label="All availability" active={filters.status === "all"} onClick={() => set("status")("all")} />{statuses.map((status) => <FilterChip key={status} label={status === "coming-soon" ? "Coming Soon" : status} active={filters.status === status} onClick={() => set("status")(status)} />)}</div>
            </div>

            {/* Clear all */}
            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="flex items-center gap-1.5 text-sm text-ink/50 hover:text-navy"
              >
                <X className="h-3.5 w-3.5" />
                Clear all filters
              </button>
            )}
          </div>
        </aside>

        {/* ── results ── */}
        <div className="flex-1 min-w-0">
          {/* Result count */}
          <p className="mb-5 text-sm text-ink/60">
            {results.length === 0
              ? "No courses found"
              : results.length === 1
              ? "1 course"
              : `${results.length} courses`}
            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="ml-3 text-orange hover:text-orange-dark"
              >
                Clear filters
              </button>
            )}
          </p>

          {error ? (
            <div className="rounded-2xl border border-orange/20 bg-orange/5 p-8 text-center"><h2 className="text-lg font-semibold text-navy">Catalogue unavailable</h2><p className="mt-2 text-sm text-ink/65">{error}</p></div>
          ) : results.length === 0 ? (
            <div className="grid">
              <EmptyState hasFilters={hasFilters} onClear={clearFilters} />
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {results.map((course) => (
                <CourseCard
                  key={course.id ?? course.slug}
                  course={course}
                  currency={currency}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </Container>
  );
}
