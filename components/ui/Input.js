import { cn } from "@/lib/utils/cn";

/**
 * Styled text input. Spread any native input props (type, name, value, onChange, ...).
 */
export function Input({ className, type = "text", ...props }) {
  return (
    <input
      type={type}
      className={cn(
        "h-11 w-full rounded-lg border border-navy/15 bg-white px-3 text-sm text-ink placeholder:text-ink/40 focus:border-orange focus:outline-none focus:ring-2 focus:ring-orange/30",
        className,
      )}
      {...props}
    />
  );
}
