"use client";

import { useState, useMemo, useId, Suspense } from "react";
import { Search, Plus, X } from "lucide-react";
import {
  BookOpen,
  Video,
  Wallet,
  User,
  ShieldCheck,
  LifeBuoy,
} from "lucide-react";
import { Container } from "@/components/ui/Container";
import { cn } from "@/lib/utils/cn";

const categoryIcons = {
  BookOpen,
  Video,
  Wallet,
  User,
  ShieldCheck,
  LifeBuoy,
};

function FaqAccordion({ item }) {
  return (
    <details className="group border-b border-navy/8 last:border-b-0">
      <summary className="flex cursor-pointer list-none items-start justify-between gap-4 py-4 text-left font-medium text-navy [&::-webkit-details-marker]:hidden">
        <span>{item.q}</span>
        <Plus
          className="mt-0.5 h-5 w-5 shrink-0 text-orange transition-transform duration-200 group-open:rotate-45"
          aria-hidden="true"
        />
      </summary>
      <p className="pb-4 text-sm leading-relaxed text-ink/70">{item.a}</p>
    </details>
  );
}

function FaqClient({ categories }) {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const searchId = useId();

  const flatItems = useMemo(
    () =>
      categories.flatMap((cat) =>
        cat.items.map((item) => ({
          ...item,
          categoryId: cat.id,
          categoryLabel: cat.label,
        })),
      ),
    [categories],
  );

  const filteredCategories = useMemo(() => {
    if (!search.trim() && activeCategory === "all") return categories;

    const q = search.trim().toLowerCase();

    return categories
      .filter((cat) =>
        activeCategory === "all" ? true : cat.id === activeCategory,
      )
      .map((cat) => ({
        ...cat,
        items: cat.items.filter(
          (item) =>
            !q ||
            item.q.toLowerCase().includes(q) ||
            item.a.toLowerCase().includes(q),
        ),
      }))
      .filter((cat) => cat.items.length > 0);
  }, [categories, search, activeCategory]);

  const hasResults = filteredCategories.some((c) => c.items.length > 0);

  return (
    <div className="bg-surface">
      <Container className="py-10 lg:py-14">
        {/* Search */}
        <div className="mb-8 max-w-lg">
          <label htmlFor={searchId} className="sr-only">
            Search FAQs
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/40"
              aria-hidden="true"
            />
            <input
              id={searchId}
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search questions…"
              className="h-11 w-full rounded-lg border border-navy/15 bg-white pl-9 pr-10 text-sm text-ink placeholder:text-ink/40 focus:border-orange focus:outline-none focus:ring-2 focus:ring-orange/30"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-ink/40 hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Category tabs */}
        <div
          className="mb-8 flex flex-wrap gap-2"
          role="tablist"
          aria-label="FAQ categories"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === "all"}
            onClick={() => setActiveCategory("all")}
            className={cn(
              "rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
              activeCategory === "all"
                ? "border-navy bg-navy text-white"
                : "border-navy/15 bg-white text-ink/70 hover:border-navy/40 hover:text-navy",
            )}
          >
            All
          </button>
          {categories.map((cat) => {
            const Icon = categoryIcons[cat.icon];
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={activeCategory === cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
                  activeCategory === cat.id
                    ? "border-navy bg-navy text-white"
                    : "border-navy/15 bg-white text-ink/70 hover:border-navy/40 hover:text-navy",
                )}
              >
                {Icon && <Icon className="h-3.5 w-3.5" aria-hidden="true" />}
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Results */}
        {!hasResults ? (
          <div className="flex flex-col items-center py-16 text-center">
            <span
              className="flex h-14 w-14 items-center justify-center rounded-full bg-navy/8 text-2xl"
              aria-hidden="true"
            >
              🔍
            </span>
            <p className="mt-4 font-semibold text-navy">No results found</p>
            <p className="mt-1 max-w-xs text-sm text-ink/60">
              Try a different search term or browse all categories.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setActiveCategory("all");
              }}
              className="mt-4 text-sm font-medium text-orange hover:text-orange-dark"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="space-y-8">
            {filteredCategories.map((cat) => {
              const Icon = categoryIcons[cat.icon];
              return (
                <section
                  key={cat.id}
                  id={cat.id}
                  aria-labelledby={`cat-${cat.id}`}
                >
                  <div className="mb-4 flex items-center gap-2">
                    {Icon && (
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange/15 text-orange">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                    )}
                    <h2
                      id={`cat-${cat.id}`}
                      className="text-lg font-semibold text-navy"
                    >
                      {cat.label}
                    </h2>
                  </div>
                  <div className="rounded-xl border border-navy/10 bg-white px-5">
                    {cat.items.map((item, i) => (
                      <FaqAccordion key={i} item={item} />
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </Container>
    </div>
  );
}

export function SuspendedFaqClient({ categories }) {
  return (
    <Suspense>
      <FaqClient categories={categories} />
    </Suspense>
  );
}
