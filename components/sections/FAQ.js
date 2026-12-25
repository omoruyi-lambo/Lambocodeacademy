import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Plus } from "lucide-react";
import { faqs } from "@/lib/data/faqs";

export function FAQ() {
  return (
    <section className="bg-white">
      <Container size="narrow" className="py-16 lg:py-24">
        <SectionHeading
          eyebrow="FAQs"
          title="Frequently asked questions"
          description="Everything you need to know about learning with us."
        />

        <div className="mt-10 divide-y divide-navy/10 overflow-hidden rounded-xl border border-navy/10 bg-white">
          {faqs.map((f, i) => (
            <details key={i} className="group p-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left font-medium text-navy [&::-webkit-details-marker]:hidden">
                <span>{f.q}</span>
                <Plus
                  className="h-5 w-5 shrink-0 text-orange transition-transform duration-200 group-open:rotate-45"
                  aria-hidden="true"
                />
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-ink/70">{f.a}</p>
            </details>
          ))}
        </div>
      </Container>
    </section>
  );
}
