import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

/**
 * Supabase auth callback handler.
 *
 * Supabase redirects here after:
 *   - Email confirmation (sign-up verification)
 *   - Password reset (then we forward to /update-password)
 *
 * The `code` query param is exchanged for a session, which sets the
 * auth cookies. The `next` param controls where the user ends up.
 */
export async function GET(request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/dashboard";

  // Validate `next` to prevent open redirects.
  const safeNext =
    next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(`${origin}${safeNext}`);
    }
  }

  // If anything went wrong, send to login with an error flag.
  return NextResponse.redirect(
    `${origin}/login?error=auth_callback_failed`,
  );
}
