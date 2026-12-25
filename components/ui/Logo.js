import Image from "next/image";
import { cn } from "@/lib/utils/cn";

const sizes = {
  sm: { box: "h-7 w-7", text: "text-base" },
  md: { box: "h-8 w-8", text: "text-lg" },
  lg: { box: "h-11 w-11", text: "text-2xl" },
};

/**
 * Lambo Code Academy logo: orange code-bracket mark + wordmark.
 * Use variant="light" on dark/navy backgrounds (footer).
 */
export function Logo({ size = "md", variant = "dark", showText = true, className }) {
  const s = sizes[size] ?? sizes.md;
  const width = size === "lg" ? 120 : size === "sm" ? 90 : 105;
  return <Image src="/Lambo-Code-Academy-Logo.png" alt="Lambo Code Academy" width={width} height={60} className={cn("h-auto w-auto max-w-full object-contain", variant === "light" && "rounded bg-white p-1", !showText && "w-9 object-left object-cover", className)} priority />;
}
