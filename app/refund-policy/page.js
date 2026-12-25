import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { siteConfig } from "@/lib/config/site";

export const metadata = {
  title: "Refund Policy",
  description:
    "Lambo Code Academy Refund Policy — how to request a refund and how payment issues are handled.",
};

const EFFECTIVE_DATE = "[OWNER REVIEW REQUIRED: insert effective date before publishing]";
const CONTACT_EMAIL = siteConfig.contact.email;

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

function OwnerReview({ label }) {
  return (
    <span className="rounded bg-amber-100 px-1.5 py-0.5 text-xs font-semibold text-amber-800">
      [OWNER REVIEW REQUIRED{label ? `: ${label}` : ""}]
    </span>
  );
}

export default function RefundPolicyPage() {
  return (
    <div className="bg-surface">
      <div className="bg-navy text-white">
        <Container className="py-12 lg:py-16">
          <p className="text-sm font-semibold uppercase tracking-wide text-orange">
            Legal
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            Refund Policy
          </h1>
          <p className="mt-3 text-white/60">Effective date: {EFFECTIVE_DATE}</p>
        </Container>
      </div>

      <Container size="narrow" className="py-12 lg:py-16">
        <div className="rounded-xl border border-navy/10 bg-white px-6 py-8 sm:px-10 sm:py-10">
          <p className="text-sm text-ink/60">
            This Refund Policy explains how{" "}
            <strong className="text-navy">Lambo Code Academy</strong> handles refund
            requests, payment issues, and duplicate charges. Please read this policy
            before purchasing a course.
          </p>

          <div className="mt-10 space-y-10">

            <Section id="eligibility" title="1. Refund eligibility">
              <p>
                Refund eligibility rules:{" "}
                <OwnerReview label="define eligibility — e.g. within X days of purchase, before Y% of course content accessed, or no refunds after access is granted" />
              </p>
              <p>
                We do not promise automatic refunds. Each request is reviewed individually
                based on the circumstances described.
              </p>
            </Section>

            <Section id="how-to-request" title="2. How to submit a refund request">
              <p>To request a refund, contact us at:</p>
              {CONTACT_EMAIL ? (
                <p>
                  <a
                    href={`mailto:${CONTACT_EMAIL}`}
                    className="font-medium text-orange hover:text-orange-dark"
                  >
                    {CONTACT_EMAIL}
                  </a>
                </p>
              ) : (
                <p>
                  <OwnerReview label="add contact email" />
                </p>
              )}
              <p>Include the following information in your request:</p>
              <ul className="ml-5 list-disc space-y-1">
                <li>Your full name and the email address on your account.</li>
                <li>The name of the course you are requesting a refund for.</li>
                <li>The date of your purchase.</li>
                <li>The reason for your request.</li>
                <li>Any relevant transaction reference or payment confirmation.</li>
              </ul>
            </Section>

            <Section id="payment-issues" title="3. Payment issues and duplicate charges">
              <p>
                If your payment was processed but you did not receive access to the course,
                contact us as soon as possible with your transaction reference. We will
                investigate and resolve the issue.
              </p>
              <p>
                If you believe you have been charged more than once for the same purchase,
                provide evidence (such as bank statements or payment confirmations) and we
                will review and resolve the discrepancy.
              </p>
              <p>
                Payment processing errors caused by Flutterwave or your bank are outside
                our direct control. We will work with Flutterwave to resolve confirmed
                duplicate charges.
              </p>
            </Section>

            <Section id="review-process" title="4. How refund requests are reviewed">
              <p>
                We review each refund request and will respond within:{" "}
                <OwnerReview label="specify response timeframe — e.g. 5 to 10 business days" />
              </p>
              <p>
                We will communicate our decision by email to the address on your account.
                If your request is approved, the refund will be processed via the original
                payment method. The time for a refund to appear depends on your payment
                provider.
              </p>
              <p>
                Refund processing timeframe:{" "}
                <OwnerReview label="specify timeframe for refund to be processed once approved — e.g. 7 to 14 business days" />
              </p>
            </Section>

            <Section id="exceptions" title="5. Exceptions and non-refundable situations">
              <p>
                Specific non-refundable situations:{" "}
                <OwnerReview label="define circumstances in which refunds will not be granted — e.g. after course completion, after a defined period, for specific product types" />
              </p>
              <p>
                We reserve the right to decline a refund request if we have evidence of
                course content being accessed beyond a reasonable preview, or if the
                request is made after any eligibility period that is confirmed and
                published.
              </p>
            </Section>

            <Section id="contact" title="6. Contact">
              <p>
                For refund requests and payment enquiries, contact us at:{" "}
                {CONTACT_EMAIL ? (
                  <a
                    href={`mailto:${CONTACT_EMAIL}`}
                    className="font-medium text-orange hover:text-orange-dark"
                  >
                    {CONTACT_EMAIL}
                  </a>
                ) : (
                  <OwnerReview label="add contact email" />
                )}
              </p>
              <p>
                You can also use our{" "}
                <Link href="/contact" className="font-medium text-orange hover:text-orange-dark">
                  Contact page
                </Link>
                .
              </p>
            </Section>

          </div>

          <div className="mt-10 rounded-lg border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800">
            <strong>Owner action required:</strong> All items marked{" "}
            <span className="rounded bg-amber-200 px-1 font-semibold">
              [OWNER REVIEW REQUIRED]
            </span>{" "}
            must be resolved with confirmed policy decisions before this page is published.
            Do not publish placeholder text as a confirmed policy.
          </div>

          <div className="mt-6 border-t border-navy/8 pt-5 text-xs text-ink/40">
            <p>Lambo Code Academy. Operated under Lambo Code.</p>
          </div>
        </div>
      </Container>
    </div>
  );
}
