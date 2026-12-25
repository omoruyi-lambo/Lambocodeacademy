import Link from "next/link";
import { redirect } from "next/navigation";
import { BookOpen, User, Settings, LogOut, LayoutDashboard } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { getUser, getProfile } from "@/lib/auth/index";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Dashboard" };

// ── Server-side sign-out form ─────────────────────────────────
// Using a plain HTML form with method POST avoids needing a client
// component just for the logout button.
function SignOutForm() {
  return (
    <form action="/api/auth/signout" method="POST">
      <button
        type="submit"
        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-ink/70 transition-colors hover:bg-surface hover:text-navy"
      >
        <LogOut className="h-4 w-4" aria-hidden="true" />
        Sign out
      </button>
    </form>
  );
}

// ── Nav items (placeholders — full implementations in later phases)
const navItems = [
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
  },
  {
    href: "/dashboard/my-courses",
    label: "My courses",
    icon: BookOpen,
  },
  {
    href: "/dashboard/profile",
    label: "Profile",
    icon: User,
  },
  {
    href: "/dashboard/settings",
    label: "Settings",
    icon: Settings,
  },
];

// ── Page ─────────────────────────────────────────────────────
export default async function DashboardPage() {
  // Server-side auth guard — redirects to /login if unauthenticated.
  const user = await getUser();
  if (!user) {
    redirect("/login?redirect=/dashboard");
  }

  // Fetch the profile row (name may come from trigger-created row).
  const profile = await getProfile();

  const displayName =
    profile?.full_name ||
    user.user_metadata?.full_name ||
    user.email?.split("@")[0] ||
    "Student";

  const displayEmail = profile?.email || user.email || "";
  const supabase = await createClient();
  const { data: enrollments } = await supabase
    .from("enrollments")
    .select("id, enrollment_status, enrolled_at, course:courses(id, title, slug, thumbnail_url)")
    .eq("student_id", user.id)
    .order("enrolled_at", { ascending: false });

  return (
    <div className="bg-surface min-h-screen">
      {/* Top bar */}
      <div className="border-b border-navy/10 bg-white">
        <Container className="flex h-16 items-center justify-between gap-4">
          <p className="text-sm font-medium text-navy">
            Welcome back,{" "}
            <span className="text-orange">{displayName}</span>
          </p>
          <SignOutForm />
        </Container>
      </div>

      <Container className="py-8 lg:py-12">
        <div className="grid gap-8 lg:grid-cols-[220px_1fr]">

          {/* ── Sidebar ── */}
          <aside>
            <nav aria-label="Dashboard navigation">
              <ul className="space-y-1">
                {navItems.map(({ href, label, icon: Icon }) => (
                  <li key={href}>
                    <Link
                      href={href}
                      className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-ink/70 transition-colors hover:bg-white hover:text-navy"
                    >
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="mt-4 border-t border-navy/10 pt-4">
                <SignOutForm />
              </div>
            </nav>
          </aside>

          {/* ── Main ── */}
          <main className="min-w-0">
            {/* Profile summary */}
            <div className="rounded-xl border border-navy/10 bg-white p-6">
              <div className="flex items-start gap-4">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-navy/8 text-xl font-bold text-navy">
                  {displayName.charAt(0).toUpperCase()}
                </span>
                <div className="min-w-0">
                  <p className="text-lg font-semibold text-navy">
                    {displayName}
                  </p>
                  <p className="mt-0.5 truncate text-sm text-ink/60">
                    {displayEmail}
                  </p>
                  <p className="mt-1 text-xs text-ink/40">
                    Role:{" "}
                    <span className="font-medium capitalize text-ink/60">
                      {profile?.role ?? "student"}
                    </span>
                  </p>
                </div>
              </div>
            </div>

            {/* Nav cards */}
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              {[
                {
                  icon: BookOpen,
                  label: "My courses",
                  description:
                    "Your enrolled courses will appear here after purchase.",
                  href: "/dashboard/my-courses",
                },
                {
                  icon: User,
                  label: "Profile",
                  description: "Update your name and account details.",
                  href: "/dashboard/profile",
                },
                {
                  icon: Settings,
                  label: "Settings",
                  description: "Manage your account preferences.",
                  href: "/dashboard/settings",
                },
              ].map(({ icon: Icon, label, description, href }) => (
                <Link
                  key={href}
                  href={href}
                  className="flex flex-col gap-2 rounded-xl border border-navy/10 bg-white p-5 transition-shadow hover:shadow-sm"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange/15 text-orange">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <p className="font-semibold text-navy">{label}</p>
                  <p className="text-xs text-ink/60">{description}</p>
                </Link>
              ))}
            </div>

            {enrollments?.length ? <div className="mt-6 rounded-xl border border-navy/10 bg-white p-6"><h2 className="font-semibold text-navy">My courses</h2><div className="mt-4 grid gap-3 sm:grid-cols-2">{enrollments.map((enrollment) => <Link key={enrollment.id} href={`/courses/${enrollment.course?.slug}`} className="rounded-xl border border-navy/10 p-4 hover:border-orange/40"><p className="font-medium text-navy">{enrollment.course?.title}</p><p className="mt-1 text-xs capitalize text-ink/50">{enrollment.enrollment_status}</p></Link>)}</div></div> : <div className="mt-6 rounded-xl border border-navy/10 bg-white p-6 text-center">
              <BookOpen
                className="mx-auto h-8 w-8 text-navy/20"
                aria-hidden="true"
              />
              <p className="mt-3 font-semibold text-navy">No courses yet</p>
              <p className="mt-1 text-sm text-ink/60">
                Courses you purchase will appear here once your payment is
                verified. No fake enrollments are shown.
              </p>
              <Link
                href="/courses"
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-orange px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-orange-dark"
              >
                Browse courses
              </Link>
            </div>}
          </main>
        </div>
      </Container>
    </div>
  );
}
