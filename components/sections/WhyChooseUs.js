import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Icon } from "@/components/ui/Icon";
import { whyChooseUs } from "@/lib/data/homepage";

export function WhyChooseUs() {
  return (
    <section className="bg-surface">
      <Container className="py-16 lg:py-24">
        <SectionHeading
          eyebrow="Why choose us"
          title="An academy built around you"
          description="Affordable, practical and designed for flexible learning on your own schedule."
        />
        <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {whyChooseUs.map((item) => (
            <div key={item.title} className="flex gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-orange/15 text-orange">
                <Icon name={item.icon} className="h-5 w-5" />
              </span>
              <div>
                <h3 className="text-base font-semibold text-navy">{item.title}</h3>
                <p className="mt-1 text-sm text-ink/70">{item.description}</p>
              </div>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
