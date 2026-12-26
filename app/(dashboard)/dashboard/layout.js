import Link from "next/link";
import { redirect } from "next/navigation";
import { Bell } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { requireAuth } from "@/lib/auth/index";
import { getStudentContext } from "@/lib/data/student-server";
import { ResponsiveSidebar } from "@/components/dashboard/ResponsiveSidebar";

export const dynamic = "force-dynamic";
const nav = [["/dashboard", "Overview", "LayoutDashboard"], ["/dashboard/courses", "My Courses", "BookOpen"], ["/courses", "Explore Courses", "BookOpen"], ["/dashboard/assignments", "Assignments", "ClipboardList"], ["/dashboard/payments", "Payment history", "CreditCard"], ["/dashboard/notifications", "Notifications", "Bell"], ["/dashboard/profile", "My Profile", "UserRound"], ["/dashboard/settings", "Settings", "Settings"]];

export default async function StudentDashboardLayout({ children }) {
  await requireAuth("/dashboard");
  const { profile, unreadNotifications } = await getStudentContext();
  if (profile?.role === "instructor") redirect("/instructor");
  if (profile?.role === "admin") redirect("/admin");
  const name = profile?.display_name || profile?.full_name || "Student";
  return <div className="min-h-screen bg-surface"><ResponsiveSidebar items={nav} name={name} role="student" notifications={unreadNotifications} accent="student" /><div className="lg:pl-64"><header className="sticky top-0 z-30 border-b border-navy/10 bg-white/95 backdrop-blur"><Container className="flex h-16 items-center justify-between"><div className="pl-12 lg:pl-0"><p className="text-xs font-semibold uppercase tracking-[0.18em] text-orange">Your learning space</p><p className="text-sm font-semibold text-navy">Keep building your future</p></div><Link href="/dashboard/notifications" className="relative text-ink/60 hover:text-navy"><Bell className="h-5 w-5" />{unreadNotifications > 0 && <span className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-orange" />}</Link></Container></header><Container className="py-8 lg:py-10"><main className="min-w-0">{children}</main></Container></div></div>;
}
