import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { ctaContent } from "@/lib/data/homepage";

export function CTASection() {
  const { heading, description, primaryCta, secondaryCta } = ctaContent;

  return (
    <section className="bg-navy text-white">
      <Container className="py-16 text-center lg:py-20">
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{heading}</h2>
        <p className="mx-auto mt-4 max-w-xl text-white/70">{description}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button href={primaryCta.href} variant="accent" size="lg">
            {primaryCta.label}
          </Button>
          <Button href={secondaryCta.href} variant="light" size="lg">
            {secondaryCta.label}
          </Button>
        </div>
      </Container>
    </section>
  );
}
