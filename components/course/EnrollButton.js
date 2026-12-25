"use client";

/**
 * Enrollment CTA button with real Supabase auth check.
 *
 * Rules enforced (never bypassed client-side):
 *   - Logged-out  → /register?redirect=/courses/[slug]
 *     The selected course is preserved through the auth flow.
 *   - Logged-in   → /checkout?course=[slug]
 *     The checkout page (future phase) verifies payment server-side
 *     before granting any course access.
 *
 * We use supabase.auth.getUser() (not getSession()) so the check
 * is validated against Supabase servers, not just a local cookie.
 */

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils/cn";

export function EnrollButton({ slug, label = "Enroll now", className }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleEnroll() {
    setLoading(true);
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        const returnTo = encodeURIComponent(`/courses/${slug}`);
        router.push(`/register?redirect=${returnTo}`);
        return;
      }

      // Authenticated — proceed to checkout preparation.
      // Payment is verified server-side; access is never granted client-side.
      router.push(`/checkout?course=${slug}`);
    } catch {
      // If Supabase is unreachable, treat as logged out for safety.
      const returnTo = encodeURIComponent(`/courses/${slug}`);
      router.push(`/register?redirect=${returnTo}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleEnroll}
      disabled={loading}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-lg bg-orange px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-orange-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange focus-visible:ring-offset-2 disabled:opacity-60 disabled:pointer-events-none",
        className,
      )}
    >
      {loading ? "Please wait…" : label}
    </button>
  );
}
