import { cn } from "@/lib/utils/cn";

const variants = {
  default: "bg-navy/10 text-navy",
  accent: "bg-orange/15 text-orange-dark",
  outline: "border border-navy/15 text-navy",
};

/**
 * Small inline label for status, categories, or levels.
 */
export function Badge({ variant = "default", className, children, ...props }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        variants[variant],
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}
