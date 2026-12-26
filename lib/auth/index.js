import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// Re-export from the client-safe module so server code can import
// validateRedirect from either location.
export { validateRedirect } from "@/lib/auth/validate-redirect";

/**
 * Get the currently authenticated user (server-side) or null.
 * Uses getUser() which validates the JWT with Supabase servers —
 * do NOT use getSession() for auth checks (session can be stale).
 *
 * @returns {Promise<import("@supabase/supabase-js").User|null>}
 */
export async function getUser() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    return user ?? null;
  } catch {
    return null;
  }
}

/**
 * Get the profile row for the current user from public.profiles.
 * Returns null when unauthenticated or when no profile row exists yet.
 *
 * @returns {Promise<{id:string, full_name:string, email:string, avatar_url:string|null, role:string}|null>}
 */
export async function getProfile() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;

    const { data, error } = await supabase
      .from("profiles")
      .select("id, full_name, email, avatar_url, role")
      .eq("id", user.id)
      .single();

    if (error || !data) return null;
    return data;
  } catch {
    return null;
  }
}

/**
 * Require authentication. Redirects to /login (preserving destination)
 * if the user is not signed in.
 *
 * @param {string} [destination] — the page requiring auth, used as
 *   the ?redirect= param so the user is returned there after login.
 * @returns {Promise<import("@supabase/supabase-js").User>}
 */
export async function requireAuth(destination) {
  const user = await getUser();
  if (!user || !user.email_confirmed_at) {
    const to = destination
      ? `/login?redirect=${encodeURIComponent(destination)}`
      : "/login";
    redirect(to);
  }
  return user;
}

/**
 * Require a specific role. Redirects to /dashboard if the user is
 * authenticated but lacks the required role.
 * Role verification always happens server-side from the database row —
 * never from a client-readable JWT claim alone.
 *
 * @param {"student"|"admin"} role
 * @returns {Promise<{user: import("@supabase/supabase-js").User, profile: object}>}
 */
export async function requireRole(role) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user || !user.email_confirmed_at) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (!profile || profile.role !== role) {
    redirect("/dashboard");
  }

  return { user, profile };
}

export async function requireAdmin() {
  return requireRole("admin");
}

/**
 * Sign the current user out server-side via a Route Handler.
 * This is a utility for use inside POST Route Handlers only —
 * do not call from Server Components (cookies cannot be written there).
 */
export async function signOutServer() {
  const supabase = await createClient();
  await supabase.auth.signOut();
}
