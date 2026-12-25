import { Container } from "@/components/ui/Container";

function SkeletonCard() {
  return (
    <div className="animate-pulse overflow-hidden rounded-xl border border-navy/10 bg-white shadow-sm">
      <div className="aspect-[16/9] bg-navy/6" />
      <div className="space-y-3 p-5">
        <div className="flex gap-2">
          <div className="h-5 w-20 rounded-full bg-navy/8" />
          <div className="h-5 w-16 rounded-full bg-orange/10" />
        </div>
        <div className="h-5 w-3/4 rounded bg-navy/8" />
        <div className="space-y-1.5">
          <div className="h-3 w-full rounded bg-navy/5" />
          <div className="h-3 w-5/6 rounded bg-navy/5" />
        </div>
        <div className="mt-4 flex items-center justify-between gap-3">
          <div className="h-5 w-24 rounded bg-navy/8" />
          <div className="h-4 w-20 rounded bg-orange/10" />
        </div>
        <div className="h-9 w-full rounded-lg bg-navy/8" />
      </div>
    </div>
  );
}

export default function CoursesLoading() {
  return (
    <div className="min-h-screen bg-surface">
      {/* Header skeleton */}
      <div className="border-b border-navy/10 bg-white">
        <Container className="py-10 lg:py-14">
          <div className="animate-pulse space-y-3">
            <div className="h-4 w-28 rounded bg-orange/20" />
            <div className="h-9 w-72 rounded bg-navy/8" />
            <div className="h-4 w-full max-w-lg rounded bg-navy/5" />
          </div>
        </Container>
      </div>

      {/* Toolbar skeleton */}
      <Container className="py-8 lg:py-12">
        <div className="animate-pulse flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="h-10 w-full max-w-sm rounded-lg bg-white border border-navy/10" />
          <div className="flex gap-3">
            <div className="h-10 w-24 rounded-lg bg-white border border-navy/10" />
            <div className="h-10 w-36 rounded-lg bg-white border border-navy/10" />
          </div>
        </div>

        <div className="mt-6 flex gap-8">
          {/* Sidebar skeleton */}
          <div className="hidden w-56 shrink-0 animate-pulse space-y-6 lg:block">
            <div>
              <div className="mb-3 h-3 w-20 rounded bg-navy/8" />
              <div className="space-y-2">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="h-7 rounded-full bg-white border border-navy/10" />
                ))}
              </div>
            </div>
            <div>
              <div className="mb-3 h-3 w-16 rounded bg-navy/8" />
              <div className="space-y-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="h-7 rounded-full bg-white border border-navy/10" />
                ))}
              </div>
            </div>
          </div>

          {/* Grid skeleton */}
          <div className="flex-1 min-w-0">
            <div className="mb-5 h-4 w-20 animate-pulse rounded bg-navy/8" />
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          </div>
        </div>
      </Container>
    </div>
  );
}
