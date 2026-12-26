import { createServerClient } from "@supabase/ssr";
import { NextResponse } from "next/server";

/**
 * Supabase session proxy (Next.js 16+ uses proxy.js instead of middleware.js).
 *
 * Refreshes the auth token on every request so Server Components always
 * see a valid, up-to-date session. Without this the session cookie goes
 * stale and authenticated users appear logged out.
 *
 * Route protection is done per-page with requireAuth() in Server Components.
 */
export async function proxy(request) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  // If env vars are absent (e.g. CI or first-run) pass through without
  // crashing so the developer sees the app rather than a 500.
  if (!url || !key) {
    return NextResponse.next();
  }

  let response = NextResponse.next({
    request: { headers: request.headers },
  });

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        // Write updated cookies to both the request (for downstream
        // middleware) and the response (for the browser).
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value),
        );
        response = NextResponse.next({
          request: { headers: request.headers },
        });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
      },
    },
  });

  // Calling getUser() triggers token refresh if needed.
  // Ignore the result here — per-page guards handle redirects.
  const { data: { user } } = await supabase.auth.getUser();
  const protectedPath = request.nextUrl.pathname.startsWith("/dashboard") || request.nextUrl.pathname.startsWith("/admin") || request.nextUrl.pathname.startsWith("/api/student") || request.nextUrl.pathname.startsWith("/api/video") || request.nextUrl.pathname.startsWith("/api/lesson-resources") || request.nextUrl.pathname === "/api/payments/checkout";
  if (protectedPath && user && !user.email_confirmed_at) {
    if (request.nextUrl.pathname.startsWith("/api/")) return NextResponse.json({ error: "Email verification required." }, { status: 403 });
    return NextResponse.redirect(new URL(`/login?redirect=${encodeURIComponent(request.nextUrl.pathname)}`, request.url));
  }

  return response;
}

export const config = {
  matcher: [
    /*
     * Run on all paths except:
     * - _next/static  (static files)
     * - _next/image   (image optimisation)
     * - favicon.ico
     * - public folder assets (png, jpg, svg, etc.)
     */
    "/((?!_next/static|_next/image|favicon\\.ico|.*\\.(?:png|jpg|jpeg|gif|svg|ico|webp|css|js|woff2?)$).*)",
  ],
};
