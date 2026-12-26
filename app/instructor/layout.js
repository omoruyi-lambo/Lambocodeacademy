import Link from "next/link";
import { Bell } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { ResponsiveSidebar } from "@/components/dashboard/ResponsiveSidebar";
import { requireInstructorContext } from "@/lib/auth/instructor-api";

export const dynamic = "force-dynamic";
const nav = [["/instructor", "Overview", "LayoutDashboard"], ["/instructor/courses", "My Courses", "BookOpen"], ["/instructor/students", "Students", "Users"], ["/instructor/assignments", "Assignments", "ClipboardList"], ["/instructor/profile", "Profile", "UserRound"]];

export default async function InstructorLayout({ children }) {
  const context = await requireInstructorContext();
  const name = context.profile.display_name || context.profile.full_name || "Instructor";
  return <div className="min-h-screen bg-surface"><ResponsiveSidebar items={nav} name={name} role="instructor" accent="admin" /><div className="lg:pl-64"><header className="sticky top-0 z-30 border-b border-navy/10 bg-white/95 backdrop-blur"><Container className="flex h-16 items-center justify-between"><div className="pl-12 lg:pl-0"><p className="text-xs font-semibold uppercase tracking-[0.18em] text-orange">Lambo Code Academy</p><p className="text-sm font-semibold text-navy">Instructor workspace</p></div><Link href="/" className="text-sm text-ink/55 hover:text-navy">View site</Link></Container></header><Container className="py-8 lg:py-10"><main className="min-w-0">{children}</main></Container></div></div>;
}
