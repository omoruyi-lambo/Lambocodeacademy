import { createBrowserClient } from "@supabase/ssr";

/**
 * Browser Supabase client — use in Client Components only.
 * The NEXT_PUBLIC_* env vars are intentionally public (anon key only).
 * Never pass the service-role key here.
 */
export function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    throw new Error(
      "[Supabase] NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY " +
        "must be set in .env.local. Copy .env.local.example and add your " +
        "Supabase project credentials.",
    );
  }

  return createBrowserClient(url, key);
}
