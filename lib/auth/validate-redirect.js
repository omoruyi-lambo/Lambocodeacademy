/**
 * Validate a redirect destination so we never send users to external hosts.
 * This module is intentionally server/client safe — it has no imports from
 * next/headers or any server-only module.
 *
 * @param {string|null|undefined} raw
 * @returns {string}
 */

const ALLOWED_INTERNAL_PATHS = /^\/[a-zA-Z0-9\-_/?=&%#.]*$/;

export function validateRedirect(raw) {
  if (!raw) return "/dashboard";
  try {
    if (raw.startsWith("//") || raw.includes("://")) return "/dashboard";
    if (!ALLOWED_INTERNAL_PATHS.test(raw)) return "/dashboard";
    return raw;
  } catch {
    return "/dashboard";
  }
}
