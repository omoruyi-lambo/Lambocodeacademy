import Link from "next/link";
import { BarChart3, BookOpen, Building2, ClipboardList, GraduationCap, Layers3, Settings, Users, CreditCard, Bell } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { requireAdmin } from "@/lib/auth/index";
import { ResponsiveSidebar } from "@/components/dashboard/ResponsiveSidebar";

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
  ["/admin/payments", "Payments", CreditCard],
  ["/admin/notifications", "Notifications", Bell],
];

export default async function AdminLayout({ children }) {
  await requireAdmin();
  return <div className="min-h-screen bg-surface"><ResponsiveSidebar items={links} name="Administrator" role="admin" accent="admin" /><div className="lg:pl-64"><header className="sticky top-0 z-30 border-b border-navy/10 bg-white/95 backdrop-blur"><Container className="flex h-16 items-center justify-between"><div className="pl-12 lg:pl-0"><p className="text-xs font-semibold uppercase tracking-[0.18em] text-orange">Lambo Code Academy</p><p className="text-sm font-semibold text-navy">Admin workspace</p></div><Link href="/" className="text-sm text-ink/55 hover:text-navy">View site</Link></Container></header><Container className="py-8 lg:py-10"><main className="min-w-0">{children}</main></Container></div></div>;
}
