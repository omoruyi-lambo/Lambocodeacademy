"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Menu, X } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils/cn";
import { siteConfig } from "@/lib/config/site";

/**
 * Mobile navigation — receives auth state as a prop from the server
 * Header so it never calls Supabase on the client.
 */
export function MobileHeader({ user }) {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  async function handleSignOut() {
    setOpen(false);
    await fetch("/api/auth/signout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  return (
    <>
      <button
        type="button"
        className="inline-flex items-center justify-center rounded-lg p-2 text-navy md:hidden"
        onClick={() => setOpen((v) => !v)}
        aria-label="Toggle navigation menu"
        aria-expanded={open}
      >
        {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
      </button>

      {open && (
        <div className="fixed inset-x-0 top-16 z-40 border-t border-navy/10 bg-white md:hidden">
          <Container className="flex flex-col gap-1 py-4">
            {siteConfig.navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-lg px-3 py-2 text-sm font-medium text-ink/80 hover:bg-surface hover:text-navy"
                onClick={() => setOpen(false)}
              >
                {item.label}
              </Link>
            ))}

            <div className="mt-3 flex flex-col gap-2 border-t border-navy/10 pt-3">
              {user ? (
                <>
                  <Link
                    href="/dashboard"
                    onClick={() => setOpen(false)}
                    className="rounded-lg border border-navy/20 px-4 py-2 text-center text-sm font-medium text-navy hover:bg-navy/5"
                  >
                    Dashboard
                  </Link>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="rounded-lg bg-orange px-4 py-2 text-sm font-semibold text-white hover:bg-orange-dark"
                  >
                    Sign out
                  </button>
                </>
              ) : (
                <>
                  <Button
                    href="/login"
                    variant="outline"
                    size="sm"
                    onClick={() => setOpen(false)}
                  >
                    Sign in
                  </Button>
                  <Button
                    href="/register"
                    variant="accent"
                    size="sm"
                    onClick={() => setOpen(false)}
                  >
                    Get started
                  </Button>
                </>
              )}
            </div>
          </Container>
        </div>
      )}
    </>
  );
}
