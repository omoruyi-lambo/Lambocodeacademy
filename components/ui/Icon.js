import {
  GraduationCap,
  Wrench,
  Clock,
  ShieldCheck,
  Wallet,
  Target,
  Video,
  CalendarClock,
  BookOpen,
  LifeBuoy,
  Code,
  LayoutTemplate,
  Braces,
} from "lucide-react";

const icons = {
  GraduationCap,
  Wrench,
  Clock,
  ShieldCheck,
  Wallet,
  Target,
  Video,
  CalendarClock,
  BookOpen,
  LifeBuoy,
  Code,
  LayoutTemplate,
  Braces,
};

/**
 * Renders a lucide-react icon by name. Falls back to a code icon.
 * @param {{ name?: string, className?: string }} props
 */
export function Icon({ name, className, ...props }) {
  const Cmp = icons[name] ?? Code;
  return <Cmp className={className} aria-hidden="true" {...props} />;
}
