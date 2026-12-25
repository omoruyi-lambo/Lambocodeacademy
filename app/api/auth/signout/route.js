import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

/**
 * POST /api/auth/signout
 *
 * Signs the current user out server-side, clears the auth cookies via the
 * Supabase SSR client, then redirects to the homepage. Only accepts POST
 * so logout cannot be triggered by a prefetch or GET request.
 */
export async function POST(request) {
  const supabase = await createClient();
  await supabase.auth.signOut();

  const { origin } = new URL(request.url);
  return NextResponse.redirect(`${origin}/`, { status: 302 });
}
