import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";

export default function CourseNotFound() {
  return (
    <div className="bg-surface min-h-[60vh]">
      <Container className="flex flex-col items-center justify-center py-28 text-center">
        <span
          className="flex h-16 w-16 items-center justify-center rounded-full bg-navy/8 text-2xl"
          aria-hidden="true"
        >
          📂
        </span>
        <h1 className="mt-6 text-2xl font-bold text-navy">Course not found</h1>
        <p className="mt-3 max-w-sm text-ink/60">
          The course you are looking for doesn&apos;t exist or may have been removed.
          Browse our full catalogue to find what you need.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button href="/courses" variant="accent">
            Browse courses
          </Button>
          <Button href="/" variant="outline">
            Go home
          </Button>
        </div>
      </Container>
    </div>
  );
}
