import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Icon } from "@/components/ui/Icon";
import { Button } from "@/components/ui/Button";
import { about } from "@/lib/data/homepage";
import { siteConfig } from "@/lib/config/site";

export function AboutSection() {
  return (
    <section className="bg-surface">
      <Container className="py-16 lg:py-24">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-16">
          <div>
            <SectionHeading align="left" eyebrow="About" title={about.heading} />
            <div className="mt-5 space-y-4 text-ink/70">
              {about.paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
            <div className="mt-8">
              <Button href="/about" variant="outline">
                Learn more about us
              </Button>
            </div>
          </div>

          <div className="rounded-2xl bg-navy p-8 text-white">
            <p className="text-sm font-semibold uppercase tracking-wide text-orange">
              What you get
            </p>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2">
              {about.highlights.map((h) => (
                <li key={h.label} className="flex items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10 text-orange">
                    <Icon name={h.icon} className="h-4 w-4" />
                  </span>
                  <span className="text-sm text-white/90">{h.label}</span>
                </li>
              ))}
            </ul>
            <div className="mt-8 border-t border-white/10 pt-6">
              <p className="text-sm text-white/70">
                An online learning platform by{" "}
                <span className="font-semibold text-white">
                  {siteConfig.parentBrand}
                </span>
                .
              </p>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
