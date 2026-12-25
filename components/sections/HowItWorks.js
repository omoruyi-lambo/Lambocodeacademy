import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { howItWorks } from "@/lib/data/homepage";

export function HowItWorks() {
  return (
    <section className="bg-white">
      <Container className="py-16 lg:py-24">
        <SectionHeading
          eyebrow="How it works"
          title="Start learning in four steps"
          description="From sign-up to your first lesson in minutes."
        />
        <ol className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {howItWorks.map((s) => (
            <li
              key={s.step}
              className="rounded-xl border border-navy/10 bg-white p-6"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-navy text-sm font-bold text-white">
                {s.step}
              </span>
              <h3 className="mt-4 text-base font-semibold text-navy">{s.title}</h3>
              <p className="mt-2 text-sm text-ink/70">{s.description}</p>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
