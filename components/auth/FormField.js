import { cn } from "@/lib/utils/cn";

/**
 * Labelled form field wrapper.
 * Passes `id` down so <label htmlFor> and <input id> always match.
 */
export function FormField({ id, label, error, required, className, children }) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label
        htmlFor={id}
        className="text-sm font-medium text-navy"
      >
        {label}
        {required && (
          <span className="ml-0.5 text-orange" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {children}
      {error && (
        <p role="alert" className="text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
