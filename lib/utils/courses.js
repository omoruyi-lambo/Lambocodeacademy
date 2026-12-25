/**
 * Pure filter / sort / search helpers for the course catalogue.
 *
 * All functions operate on plain arrays so they work identically whether
 * the data comes from the local lib/data/courses.js placeholder or a
 * future Supabase query. Keep server-side filtering in Supabase once
 * the catalogue grows; these helpers handle client-side state in the
 * meantime.
 */

/**
 * Filter courses by search query (title + summary full-text).
 * @param {Array}  courses
 * @param {string} query
 */
export function filterBySearch(courses, query) {
  if (!query?.trim()) return courses;
  const q = query.trim().toLowerCase();
  return courses.filter(
    (c) =>
      c.title?.toLowerCase().includes(q) ||
      c.summary?.toLowerCase().includes(q) ||
      c.description?.toLowerCase().includes(q),
  );
}

/**
 * Filter courses by category id. Empty / "all" returns all courses.
 * @param {Array}  courses
 * @param {string} categoryId
 */
export function filterByCategory(courses, categoryId) {
  if (!categoryId || categoryId === "all") return courses;
  return courses.filter((c) => c.category === categoryId);
}

/**
 * Filter courses by skill level. Empty / "all" returns all courses.
 * @param {Array}  courses
 * @param {string} level
 */
export function filterByLevel(courses, level) {
  if (!level || level === "all") return courses;
  return courses.filter((c) => c.level === level);
}

export function filterByStatus(courses, status) {
  if (!status || status === "all") return courses;
  return courses.filter((c) => c.status === status);
}

/**
 * Sort courses by one of the supported sort keys.
 * Returns a new array; never mutates the input.
 * @param {Array}  courses
 * @param {"newest"|"price-asc"|"price-desc"|"title-asc"} sortKey
 * @param {"NGN"|"USD"} currency  — used for price-based sorts
 */
export function sortCourses(courses, sortKey, currency = "NGN") {
  const copy = [...courses];
  switch (sortKey) {
    case "price-asc":
      return copy.sort((a, b) => (a.price?.[currency] ?? 0) - (b.price?.[currency] ?? 0));
    case "price-desc":
      return copy.sort((a, b) => (b.price?.[currency] ?? 0) - (a.price?.[currency] ?? 0));
    case "title-asc":
      return copy.sort((a, b) => a.title.localeCompare(b.title));
    case "newest":
    default:
      // Data order is treated as newest-first from the data source.
      return copy;
  }
}

/**
 * Apply all active filters and sort in one pass.
 * This is the single function the catalogue page calls.
 */
export function applyFilters(courses, { search, category, level, status, sort, currency }) {
  let result = filterBySearch(courses, search);
  result = filterByCategory(result, category);
  result = filterByLevel(result, level);
  result = filterByStatus(result, status);
  result = sortCourses(result, sort, currency);
  return result;
}

/** Count how many active filters are non-default (useful for a "clear" badge). */
export function countActiveFilters({ category, level, status }) {
  let n = 0;
  if (category && category !== "all") n++;
  if (level && level !== "all") n++;
  if (status && status !== "all") n++;
  return n;
}
