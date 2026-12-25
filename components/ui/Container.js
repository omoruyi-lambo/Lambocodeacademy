import { cn } from "@/lib/utils/cn";

const sizes = {
  narrow: "max-w-3xl",
  default: "max-w-6xl",
  wide: "max-w-7xl",
};

/**
 * Centered, padded content wrapper used across the app.
 */
export function Container({ as: Tag = "div", size = "default", className, children, ...props }) {
  return (
    <Tag
      className={cn("mx-auto w-full px-4 sm:px-6 lg:px-8", sizes[size], className)}
      {...props}
    >
      {children}
    </Tag>
  );
}
