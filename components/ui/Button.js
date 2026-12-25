"use client";

import Link from "next/link";
import { cn } from "@/lib/utils/cn";

const variants = {
  primary: "bg-navy text-white hover:bg-navy-deep",
  accent: "bg-orange text-white hover:bg-orange-dark",
  outline: "border border-navy/20 text-navy hover:bg-navy/5",
  ghost: "text-navy hover:bg-navy/5",
  light: "bg-white text-navy border border-navy/10 hover:bg-surface",
};

const sizes = {
  sm: "h-9 px-4 text-sm",
  md: "h-11 px-6 text-sm",
  lg: "h-12 px-7 text-base",
};

/**
 * Button renders a Next.js Link when `href` is provided, otherwise a <button>.
 * Use it for primary actions and navigation CTAs.
 */
export function Button({
  href,
  variant = "primary",
  size = "md",
  className,
  children,
  ...props
}) {
  const classes = cn(
    "inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange focus-visible:ring-offset-2 focus-visible:ring-offset-white disabled:pointer-events-none disabled:opacity-50",
    variants[variant],
    sizes[size],
    className,
  );

  if (href) {
    return (
      <Link href={href} className={classes} {...props}>
        {children}
      </Link>
    );
  }

  return (
    <button className={classes} {...props}>
      {children}
    </button>
  );
}
