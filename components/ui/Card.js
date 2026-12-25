import { cn } from "@/lib/utils/cn";

/**
 * Surface card with a subtle border and shadow for grouping content.
 */
export function Card({ as: Tag = "div", className, children, ...props }) {
  return (
    <Tag
      className={cn("rounded-xl border border-navy/10 bg-white shadow-sm", className)}
      {...props}
    >
      {children}
    </Tag>
  );
}
