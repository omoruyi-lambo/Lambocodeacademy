import { Container } from "@/components/ui/Container";

function Skeleton({ className }) {
  return (
    <div className={`animate-pulse rounded bg-navy/8 ${className ?? ""}`} />
  );
}

export default function CourseDetailLoading() {
  return (
    <div className="bg-surface min-h-screen">
      {/* Banner */}
      <div className="bg-navy">
        <Container className="py-10 lg:py-14">
          <div className="animate-pulse space-y-4 lg:max-w-2xl">
            <div className="flex gap-2">
              <Skeleton className="h-5 w-28 rounded-full bg-white/10" />
              <Skeleton className="h-5 w-20 rounded-full bg-white/10" />
            </div>
            <Skeleton className="h-9 w-3/4 bg-white/10" />
            <Skeleton className="h-4 w-full bg-white/10" />
            <Skeleton className="h-4 w-5/6 bg-white/10" />
          </div>
        </Container>
      </div>

      <Container className="py-10 lg:py-14">
        <div className="grid gap-10 lg:grid-cols-[1fr_320px]">
          {/* Main content */}
          <div className="animate-pulse space-y-10">
            {/* What you'll learn */}
            <div className="space-y-3">
              <Skeleton className="h-6 w-44" />
              <div className="rounded-xl border border-navy/10 bg-white p-6 space-y-3">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Skeleton key={i} className="h-4" style={{ width: `${70 + (i % 3) * 10}%` }} />
                ))}
              </div>
            </div>
            {/* Curriculum */}
            <div className="space-y-3">
              <Skeleton className="h-6 w-36" />
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="rounded-xl border border-navy/10 bg-white p-5 space-y-2">
                  <Skeleton className="h-5 w-48" />
                  <Skeleton className="h-3 w-32" />
                </div>
              ))}
            </div>
          </div>

          {/* Pricing sidebar */}
          <div className="animate-pulse">
            <div className="rounded-2xl border border-navy/10 bg-white p-6 space-y-4">
              <Skeleton className="h-9 w-32" />
              <Skeleton className="h-11 w-full rounded-lg" />
              <Skeleton className="h-3 w-3/4 mx-auto" />
              <div className="border-t border-navy/8 pt-4 space-y-3">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-4 w-full" />
                ))}
              </div>
            </div>
          </div>
        </div>
      </Container>
    </div>
  );
}
