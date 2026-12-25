import { SuspendedFaqClient } from "@/components/faqs/FaqClient";
import { Container } from "@/components/ui/Container";
import { CTASection } from "@/components/sections/CTASection";
import { faqCategories } from "@/lib/data/faq-page";

export const metadata = {
  title: "FAQs",
  description:
    "Answers to common questions about Lambo Code Academy — registration, courses, payments, account access, and technical support.",
};

export default function FaqsPage() {
  return (
    <>
      {/* Banner */}
      <div className="bg-navy text-white">
        <Container className="py-14 lg:py-20">
          <p className="text-sm font-semibold uppercase tracking-wide text-orange">
            Help centre
          </p>
          <h1 className="mt-3 max-w-2xl text-4xl font-bold tracking-tight sm:text-5xl">
            Frequently asked questions
          </h1>
          <p className="mt-5 max-w-xl text-lg text-white/70">
            Browse by category or search for the answer you need.
          </p>
        </Container>
      </div>

      {/* Client shell: search + category tabs + accordions */}
      <SuspendedFaqClient categories={faqCategories} />

      {/* Footer prompt */}
      <div className="bg-surface">
        <Container className="py-10">
          <div className="rounded-xl border border-navy/10 bg-white p-6 text-center">
            <p className="text-sm font-semibold text-navy">
              Still have a question?
            </p>
            <p className="mt-1 text-sm text-ink/60">
              If you didn&apos;t find what you were looking for, we&apos;re
              happy to help.
            </p>
            <a
              href="/contact"
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-orange px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-orange-dark"
            >
              Contact us
            </a>
          </div>
        </Container>
      </div>

      <CTASection />
    </>
  );
}
