import { Suspense } from "react";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { Logo } from "@/components/ui/Logo";
import { Button } from "@/components/ui/Button";
import { siteConfig } from "@/lib/config/site";
import { getUser } from "@/lib/auth/index";
import { MobileHeader } from "@/components/layout/MobileHeader";
import { UserNav } from "@/components/layout/UserNav";

/**
 * Server Component header.
 * Fetches auth state server-side and passes it to client sub-components
 * so the nav buttons show the correct state (authenticated vs guest)
 * without an extra client round-trip.
 */
export async function Header() {
  // getUser() returns null when env vars are missing or user is logged out.
  const user = await getUser();

  return (
    <header className="sticky top-0 z-50 border-b border-navy/10 bg-white">
      <Container className="flex h-16 items-center justify-between">
        <Link href="/" aria-label="Lambo Code Academy — home" className="shrink-0">
          <Logo />
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
          {siteConfig.navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-lg px-3 py-2 text-sm font-medium text-ink/80 transition-colors hover:bg-surface hover:text-navy"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Desktop auth controls */}
        <div className="hidden items-center gap-2 md:flex">
          {user ? (
            <UserNav user={user} />
          ) : (
            <>
              <Button href="/login" variant="ghost" size="sm">
                Sign in
              </Button>
              <Button href="/register" variant="accent" size="sm">
                Get started
              </Button>
            </>
          )}
        </div>

        {/* Mobile — client component handles open/close state */}
        <MobileHeader user={user} />
      </Container>
    </header>
  );
}
