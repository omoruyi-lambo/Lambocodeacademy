import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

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
      const { data: { user } } = await supabase.auth.getUser();
      if (user?.email) {
        const admin = createAdminClient();
        const { data: invitation } = await admin.from("instructor_invitations").select("id").eq("email", user.email.toLowerCase()).eq("status", "pending").gt("expires_at", new Date().toISOString()).maybeSingle();
        if (invitation) {
          await admin.from("profiles").update({ role: "instructor" }).eq("id", user.id);
          await admin.from("instructor_profiles").upsert({ id: user.id, approval_status: "pending" });
          await admin.from("instructor_invitations").update({ status: "accepted", accepted_at: new Date().toISOString() }).eq("id", invitation.id);
        }
      }
      return NextResponse.redirect(`${origin}${safeNext}`);
    }
  }

  // If anything went wrong, send to login with an error flag.
  return NextResponse.redirect(
    `${origin}/login?error=auth_callback_failed`,
  );
}
