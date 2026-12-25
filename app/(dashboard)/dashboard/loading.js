import { Container } from "@/components/ui/Container";

function Skeleton({ className }) {
  return <div className={`animate-pulse rounded bg-navy/8 ${className ?? ""}`} />;
}

export default function DashboardLoading() {
  return (
    <div className="bg-surface min-h-screen">
      {/* Top bar */}
      <div className="border-b border-navy/10 bg-white">
        <Container className="flex h-16 items-center justify-between">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-9 w-24 rounded-lg" />
        </Container>
      </div>

      <Container className="py-8 lg:py-12">
        <div className="grid gap-8 lg:grid-cols-[220px_1fr]">
          {/* Sidebar */}
          <aside className="hidden lg:block">
            <div className="animate-pulse space-y-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-10 rounded-lg" />
              ))}
            </div>
          </aside>

          {/* Main */}
          <div className="animate-pulse space-y-6">
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-4 w-48" />
            <div className="grid gap-4 sm:grid-cols-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div
                  key={i}
                  className="rounded-xl border border-navy/10 bg-white p-6"
                >
                  <Skeleton className="h-6 w-6 rounded-lg" />
                  <Skeleton className="mt-4 h-4 w-24" />
                  <Skeleton className="mt-2 h-3 w-32" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </Container>
    </div>
  );
}
