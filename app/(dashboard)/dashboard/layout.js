import Link from "next/link";
import { Bell, BookOpen, ClipboardList, LayoutDashboard, LogOut, Settings, UserRound } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Logo } from "@/components/ui/Logo";
import { requireAuth } from "@/lib/auth/index";
import { getStudentContext } from "@/lib/data/student-server";

export const dynamic = "force-dynamic";
const nav = [["/dashboard", "Overview", LayoutDashboard], ["/dashboard/courses", "My Courses", BookOpen], ["/courses", "Explore Courses", BookOpen], ["/dashboard/assignments", "Assignments", ClipboardList], ["/dashboard/notifications", "Notifications", Bell], ["/dashboard/profile", "My Profile", UserRound], ["/dashboard/settings", "Settings", Settings]];

export default async function StudentDashboardLayout({ children }) {
  await requireAuth("/dashboard");
  const { profile, unreadNotifications } = await getStudentContext();
  const name = profile?.display_name || profile?.full_name || "Student";
  return <div className="min-h-screen bg-surface"><header className="border-b border-navy/10 bg-white"><Container className="flex h-16 items-center justify-between"><Link href="/dashboard"><Logo /></Link><div className="flex items-center gap-4"><Link href="/dashboard/notifications" aria-label="Notifications" className="relative text-ink/60 hover:text-navy"><Bell className="h-5 w-5" />{unreadNotifications > 0 && <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-orange px-1 text-[10px] font-bold text-white">{unreadNotifications}</span>}</Link><span className="hidden text-sm font-medium text-navy sm:block">{name}</span><form action="/api/auth/signout" method="POST"><button className="inline-flex items-center gap-2 rounded-lg px-2 py-2 text-sm text-ink/60 hover:bg-surface hover:text-navy" title="Sign out"><LogOut className="h-4 w-4" /><span className="hidden sm:inline">Sign out</span></button></form></div></Container></header><Container className="grid gap-8 py-8 lg:grid-cols-[220px_1fr] lg:py-10"><aside><nav aria-label="Student navigation" className="space-y-1">{nav.map(([href, label, Icon]) => <Link href={href} key={href} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-ink/65 transition-colors hover:bg-white hover:text-navy"><Icon className="h-4 w-4" />{label}</Link>)}</nav></aside><main className="min-w-0">{children}</main></Container></div>;
}
