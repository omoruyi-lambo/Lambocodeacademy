import Link from "next/link";
import { Container } from "@/components/ui/Container";

export const metadata = {
  title: "Disclaimer",
  description:
    "Lambo Code Academy Disclaimer — educational purpose, limitations, and no guarantee of employment, income, or outcomes.",
};

const EFFECTIVE_DATE = "[OWNER REVIEW REQUIRED: insert effective date before publishing]";

function Section({ id, title, children }) {
  return (
    <section id={id} aria-labelledby={id} className="scroll-mt-20">
      <h2 id={id} className="text-xl font-bold text-navy">
        {title}
      </h2>
      <div className="mt-3 space-y-3 text-sm leading-relaxed text-ink/80">
        {children}
      </div>
    </section>
  );
}

export default function DisclaimerPage() {
  return (
    <div className="bg-surface">
      <div className="bg-navy text-white">
        <Container className="py-12 lg:py-16">
          <p className="text-sm font-semibold uppercase tracking-wide text-orange">
            Legal
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            Disclaimer
          </h1>
          <p className="mt-3 text-white/60">Effective date: {EFFECTIVE_DATE}</p>
        </Container>
      </div>

      <Container size="narrow" className="py-12 lg:py-16">
        <div className="rounded-xl border border-navy/10 bg-white px-6 py-8 sm:px-10 sm:py-10">
          <p className="text-sm text-ink/60">
            Please read this Disclaimer carefully before using{" "}
            <strong className="text-navy">Lambo Code Academy</strong> or purchasing any
            course. It explains the nature and limitations of our educational content.
          </p>

          <div className="mt-10 space-y-10">

            <Section id="educational-purpose" title="1. Educational purpose">
              <p>
                All courses and content on Lambo Code Academy are provided for
                educational and informational purposes only. Our courses are designed to
                teach practical technology skills through recorded lessons and project-based
                learning.
              </p>
              <p>
                Course content reflects the knowledge and approach of the instructor at
                the time of recording. It is intended to build skills and understanding,
                not to constitute professional advice of any kind.
              </p>
            </Section>

            <Section id="no-guarantees" title="2. No guarantee of employment, income, or outcome">
              <p>
                Completing a course on Lambo Code Academy does not guarantee:
              </p>
              <ul className="ml-5 list-disc space-y-1">
                <li>Employment or job placement of any kind.</li>
                <li>Any specific income level or financial outcome.</li>
                <li>Admission to any educational institution or programme.</li>
                <li>Certification or accreditation by any external body.</li>
                <li>Success in starting or growing a business.</li>
                <li>Proficiency to any particular industry standard.</li>
              </ul>
              <p>
                Technology skills take time, practice, and ongoing learning beyond any
                single course. Results vary depending on the individual, the effort
                applied, prior experience, and many other factors we cannot control.
              </p>
            </Section>

            <Section id="no-certification" title="3. Certificates and credentials">
              <p>
                Lambo Code Academy may issue certificates of completion for courses.
                These certificates confirm that you completed the course — they are not
                professional qualifications, externally accredited credentials, or
                guarantees of any level of competence.
              </p>
              <p>
                We do not claim affiliation with, or accreditation by, any professional
                body, government body, or academic institution.
              </p>
            </Section>

            <Section id="content-changes" title="4. Course content may change">
              <p>
                Technology evolves quickly. Course content that was accurate at the time
                of recording may become outdated as tools, languages, frameworks, or
                best practices change.
              </p>
              <p>
                We endeavour to keep courses relevant but cannot guarantee that every
                lesson will reflect the most current version of any tool or technology
                covered. Check the course page for information about when content was last
                reviewed.
              </p>
            </Section>

            <Section id="third-party-tools" title="5. Third-party tools and services">
              <p>
                Courses may reference or teach the use of third-party tools, software,
                platforms, or services. These are subject to their own terms of service,
                pricing, availability, and changes. Lambo Code Academy is not affiliated
                with, endorsed by, or responsible for any third-party tool or service
                mentioned in our courses.
              </p>
              <p>
                Free tools and services referenced in courses may change their pricing or
                availability at any time and without notice to us.
              </p>
            </Section>

            <Section id="accuracy" title="6. Accuracy of content">
              <p>
                We make reasonable efforts to ensure the accuracy of course content, but
                we do not warrant that all information is complete, accurate, or
                up-to-date. We are not liable for any errors or omissions in course
                content.
              </p>
            </Section>

            <Section id="no-claims" title="7. No false claims about outcomes">
              <p>
                Lambo Code Academy does not make claims about average student outcomes,
                salary increases, job placement rates, or business success rates. Any
                such figures would be invented. We build our courses on honest, practical
                instruction — not marketing numbers.
              </p>
            </Section>

            <Section id="contact" title="8. Questions">
              <p>
                If you have questions about this Disclaimer, contact us via our{" "}
                <Link href="/contact" className="font-medium text-orange hover:text-orange-dark">
                  Contact page
                </Link>
                .
              </p>
            </Section>

          </div>

          <div className="mt-10 border-t border-navy/8 pt-5 text-xs text-ink/40">
            <p>Lambo Code Academy. Operated under Lambo Code.</p>
          </div>
        </div>
      </Container>
    </div>
  );
}
