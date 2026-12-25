import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Icon } from "@/components/ui/Icon";
import { Card } from "@/components/ui/Card";
import { benefits } from "@/lib/data/homepage";

export function Benefits() {
  return (
    <section className="bg-surface">
      <Container className="py-16 lg:py-24">
        <SectionHeading
          eyebrow="Benefits"
          title="Built for real progress"
          description="Practical, flexible and affordable — everything you need to actually grow your skills."
        />
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {benefits.map((b) => (
            <Card key={b.title} className="p-6">
              <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-orange/15 text-orange">
                <Icon name={b.icon} className="h-5 w-5" />
              </span>
              <h3 className="mt-4 text-base font-semibold text-navy">{b.title}</h3>
              <p className="mt-2 text-sm text-ink/70">{b.description}</p>
            </Card>
          ))}
        </div>
      </Container>
    </section>
  );
}
