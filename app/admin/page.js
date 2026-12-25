import { BarChart3, BookOpen, CreditCard, LayoutDashboard, Settings, Users } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Logo } from "@/components/ui/Logo";
import { requireAdmin } from "@/lib/auth/index";

const nav = [[LayoutDashboard, "Overview"], [Users, "Students"], [BookOpen, "Courses"], [BookOpen, "Departments"], [BookOpen, "Lessons"], [Users, "Enrolments"], [CreditCard, "Payments"], [Settings, "Settings"]];
export const metadata = { title: "Admin dashboard" };
export const dynamic = "force-dynamic";

export default async function AdminPage() { await requireAdmin(); return <div className="min-h-screen bg-surface"><div className="border-b border-navy/10 bg-white"><Container className="flex h-16 items-center justify-between"><Logo /><span className="rounded-full bg-navy px-3 py-1 text-xs font-semibold text-white">Admin</span></Container></div><Container className="grid gap-8 py-8 lg:grid-cols-[230px_1fr] lg:py-12"><aside><nav aria-label="Admin navigation" className="space-y-1">{nav.map(([Icon, label]) => <a href="#" key={label} className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium ${label === "Overview" ? "bg-navy text-white" : "text-ink/65 hover:bg-white hover:text-navy"}`}><Icon className="h-4 w-4" />{label}</a>)}</nav></aside><main><p className="text-sm font-semibold uppercase tracking-[0.18em] text-orange">Academy operations</p><h1 className="mt-2 text-3xl font-bold text-navy">Overview</h1><div className="mt-8 rounded-2xl border border-dashed border-navy/20 bg-white p-10 text-center"><BarChart3 className="mx-auto h-8 w-8 text-navy/25" /><h2 className="mt-4 text-lg font-semibold text-navy">Connect your academy data</h2><p className="mx-auto mt-2 max-w-md text-sm leading-7 text-ink/60">Analytics, students, courses and payments will appear here after the admin data layer is connected. No placeholder records are shown.</p></div></main></Container></div>; }
