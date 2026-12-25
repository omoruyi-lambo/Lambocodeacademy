import { cn } from "@/lib/utils/cn";

/**
 * Consistent section heading with an optional eyebrow and description.
 */
export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
  as: Tag = "h2",
  className,
}) {
  return (
    <div
      className={cn(
        align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-2xl",
        className,
      )}
    >
      {eyebrow ? (
        <p className="text-sm font-semibold uppercase tracking-wide text-orange">
          {eyebrow}
        </p>
      ) : null}
      <Tag className="mt-3 text-3xl font-bold tracking-tight text-navy sm:text-4xl">
        {title}
      </Tag>
      {description ? <p className="mt-4 text-lg text-ink/70">{description}</p> : null}
    </div>
  );
}
