import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { cn } from "@/lib/utils/cn";

/**
 * Shared card shell for all auth pages.
 * Renders the logo, a heading, an optional sub-heading, the form
 * content, and an optional footer link.
 */
export function AuthCard({ title, subtitle, footer, className, children }) {
  return (
    <div
      className={cn(
        "w-full rounded-2xl border border-navy/10 bg-white px-6 py-8 shadow-sm sm:px-10 sm:py-10",
        className,
      )}
    >
      <div className="mb-7 flex flex-col items-center text-center">
        <Link href="/" aria-label="Lambo Code Academy — home">
          <Logo size="md" />
        </Link>
        <h1 className="mt-5 text-2xl font-bold tracking-tight text-navy">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-2 text-sm text-ink/60">{subtitle}</p>
        )}
      </div>

      {children}

      {footer && (
        <div className="mt-6 text-center text-sm text-ink/60">{footer}</div>
      )}
    </div>
  );
}
