import Link from "next/link";
import { BarChart3, BookOpen, Building2, ClipboardList, GraduationCap, Layers3, Settings, Users } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Logo } from "@/components/ui/Logo";
import { requireAdmin } from "@/lib/auth/index";

export const dynamic = "force-dynamic";

const links = [
  ["/admin", "Overview", BarChart3],
  ["/admin/courses", "Courses", BookOpen],
  ["/admin/departments", "Departments", Building2],
  ["/admin/curriculum", "Lessons & curriculum", Layers3],
  ["/admin/students", "Students", Users],
  ["/admin/instructors", "Instructors", GraduationCap],
  ["/admin/enrolments", "Enrolments", ClipboardList],
  ["/admin/assignments", "Assignments", ClipboardList],
  ["/admin/settings", "Settings", Settings],
];

export default async function AdminLayout({ children }) {
  await requireAdmin();
  return <div className="min-h-screen bg-surface"><header className="border-b border-navy/10 bg-white"><Container className="flex h-16 items-center justify-between"><Link href="/admin" aria-label="Admin dashboard"><Logo /></Link><div className="flex items-center gap-4"><span className="rounded-full bg-navy px-3 py-1 text-xs font-semibold text-white">Admin workspace</span><Link href="/" className="text-sm text-ink/55 hover:text-navy">View site</Link></div></Container></header><Container className="grid gap-8 py-8 lg:grid-cols-[230px_1fr] lg:py-10"><aside><nav aria-label="Admin navigation" className="space-y-1">{links.map(([href, label, Icon]) => <Link href={href} key={href} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-ink/65 transition-colors hover:bg-white hover:text-navy"><Icon className="h-4 w-4" />{label}</Link>)}</nav></aside><main className="min-w-0">{children}</main></Container></div>;
}
