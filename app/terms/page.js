import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { siteConfig } from "@/lib/config/site";

export const metadata = {
  title: "Terms and Conditions",
  description:
    "Lambo Code Academy Terms and Conditions — your rights and responsibilities when using our platform.",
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

export default function TermsPage() {
  return (
    <div className="bg-surface">
      <div className="bg-navy text-white">
        <Container className="py-12 lg:py-16">
          <p className="text-sm font-semibold uppercase tracking-wide text-orange">
            Legal
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            Terms and Conditions
          </h1>
          <p className="mt-3 text-white/60">Effective date: {EFFECTIVE_DATE}</p>
        </Container>
      </div>

      <Container size="narrow" className="py-12 lg:py-16">
        <div className="rounded-xl border border-navy/10 bg-white px-6 py-8 sm:px-10 sm:py-10">
          <p className="text-sm text-ink/60">
            These Terms and Conditions govern your access to and use of{" "}
            <strong className="text-navy">Lambo Code Academy</strong>, operated under{" "}
            <strong className="text-navy">Lambo Code</strong>. By registering or using
            this platform you agree to these terms. If you do not agree, do not use the
            platform.
          </p>

          <div className="mt-10 space-y-10">

            <Section id="eligibility" title="1. Eligibility and account registration">
              <p>
                You must be at least 13 years old to register for an account. If you are
                under the age of majority in your country, you must have permission from a
                parent or guardian.
              </p>
              <p>
                You must provide accurate, complete and current information when
                registering. You are responsible for maintaining the accuracy of your
                account information.
              </p>
              <p>
                Each person may hold one account. Creating multiple accounts to circumvent
                restrictions is not permitted.
              </p>
            </Section>

            <Section id="account-responsibilities" title="2. Account responsibilities">
              <p>
                You are responsible for all activity that takes place under your account.
                Keep your password secure and do not share your login credentials with
                others.
              </p>
              <p>
                Notify us immediately at{" "}
                {CONTACT_EMAIL ? (
                  <a
                    href={`mailto:${CONTACT_EMAIL}`}
                    className="font-medium text-orange hover:text-orange-dark"
                  >
                    {CONTACT_EMAIL}
                  </a>
                ) : (
                  <OwnerReview label="add contact email" />
                )}{" "}
                if you believe your account has been compromised.
              </p>
            </Section>

            <Section id="purchases" title="3. Course purchases and pricing">
              <p>
                Courses are sold individually. There is no compulsory monthly subscription.
                Prices are listed in Nigerian Naira (NGN) and US Dollars (USD). Each
                currency price is set independently and is not automatically derived from
                an exchange rate.
              </p>
              <p>
                The minimum course price is ₦{siteConfig.minCoursePrice.NGN.toLocaleString("en-NG")}{" "}
                NGN. Prices are subject to change. The price shown on the course page at
                the time of your enrollment is the price charged.
              </p>
              <p>
                Payment is required before course access is granted. We use Flutterwave
                to process payments. By purchasing a course you also agree to
                Flutterwave&apos;s terms of service.
              </p>
            </Section>

            <Section id="failed-payments" title="4. Payment processing and failed transactions">
              <p>
                If your payment is not completed or is declined, you will not be enrolled
                in the course and no charge will be applied. If you believe you have been
                charged without receiving course access, contact us promptly.
              </p>
              <p>
                We are not responsible for failures, delays, or errors caused by
                Flutterwave or your payment provider.
              </p>
            </Section>

            <Section id="course-access" title="5. Course access and permitted use">
              <p>
                Upon verified payment, you are granted a personal, non-transferable licence
                to access the course content for your own private study.
              </p>
              <p>
                You may not share, copy, redistribute, resell, sublicence, broadcast,
                record, or otherwise reproduce any course content — including video lessons,
                written materials, or supplementary resources — in any form without
                express written permission from Lambo Code Academy.
              </p>
              <p>
                Course access duration:{" "}
                <OwnerReview label="define access duration policy — e.g. permanent after purchase, or time-limited" />
              </p>
            </Section>

            <Section id="intellectual-property" title="6. Intellectual property">
              <p>
                All course content, materials, branding, and platform code are the
                intellectual property of Lambo Code and Lambo Code Academy. Nothing in
                these terms grants you ownership of any content.
              </p>
              <p>
                Any personal projects you build while following a course remain your own
                work. The course materials you used to build them remain ours.
              </p>
            </Section>

            <Section id="acceptable-use" title="7. Acceptable use and prohibited conduct">
              <p>You agree not to:</p>
              <ul className="ml-5 list-disc space-y-1">
                <li>Use the platform for any unlawful purpose.</li>
                <li>Attempt to gain unauthorised access to any part of the platform.</li>
                <li>Share, resell, or redistribute course content.</li>
                <li>Interfere with the operation of the platform or its infrastructure.</li>
                <li>Impersonate another person or entity.</li>
                <li>Upload or transmit malicious code.</li>
                <li>Harass, threaten, or harm other users or staff.</li>
              </ul>
            </Section>

            <Section id="refund-cancellation" title="8. Refund and cancellation policy">
              <p>
                Our refund policy is set out in full in our{" "}
                <Link
                  href="/refund-policy"
                  className="font-medium text-orange hover:text-orange-dark"
                >
                  Refund Policy
                </Link>
                .
              </p>
              <p>
                Refund eligibility:{" "}
                <OwnerReview label="define refund eligibility — e.g. within X days, before Y% of course consumed" />
              </p>
            </Section>

            <Section id="suspension" title="9. Account suspension and termination">
              <p>
                We reserve the right to suspend or terminate your account if you breach
                these terms or if we have reasonable grounds to believe your account is
                being used fraudulently or in a way that harms the platform or other users.
              </p>
              <p>
                Consequences of termination on purchased course access:{" "}
                <OwnerReview label="define whether purchased access is forfeited on termination for breach" />
              </p>
            </Section>

            <Section id="service-availability" title="10. Service availability and limitations">
              <p>
                We aim to keep the platform available but cannot guarantee uninterrupted
                access. We may carry out maintenance, updates, or changes to the platform
                at any time and without prior notice.
              </p>
              <p>
                We are not liable for any loss or inconvenience caused by temporary
                unavailability of the platform or its content.
              </p>
            </Section>

            <Section id="disclaimer" title="11. Disclaimer of warranties">
              <p>
                The platform and all course content are provided &ldquo;as is&rdquo;
                without warranties of any kind. We do not warrant that courses will meet
                your specific requirements or that any skills acquired will lead to
                employment, income, or any particular outcome. See our{" "}
                <Link
                  href="/disclaimer"
                  className="font-medium text-orange hover:text-orange-dark"
                >
                  Disclaimer
                </Link>{" "}
                for full detail.
              </p>
            </Section>

            <Section id="limitation-liability" title="12. Limitation of liability">
              <p>
                Limitation of liability amount and scope:{" "}
                <OwnerReview label="define maximum liability cap and applicable exclusions with legal advice" />
              </p>
            </Section>

            <Section id="changes" title="13. Changes to these terms">
              <p>
                We may update these Terms and Conditions at any time. The revised version
                will be published at this URL with an updated effective date. Continued use
                of the platform after changes are published constitutes acceptance of the
                revised terms.
              </p>
            </Section>

            <Section id="governing-law" title="14. Governing law and dispute resolution">
              <p>
                Governing law and jurisdiction:{" "}
                <OwnerReview label="specify applicable law and jurisdiction — e.g. laws of Nigeria — with legal advice" />
              </p>
              <p>
                Dispute resolution process:{" "}
                <OwnerReview label="define whether disputes go to arbitration, specific courts, or mediation" />
              </p>
            </Section>

            <Section id="contact-legal" title="15. Contact">
              <p>
                For questions about these terms, contact us at:{" "}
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
            </Section>

          </div>

          <div className="mt-10 rounded-lg border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800">
            <strong>Owner action required:</strong> Items marked{" "}
            <span className="rounded bg-amber-200 px-1 font-semibold">
              [OWNER REVIEW REQUIRED]
            </span>{" "}
            above must be resolved and replaced with confirmed policies before these
            terms are published to users. Consider obtaining legal advice appropriate to
            your jurisdiction.
          </div>

          <div className="mt-6 border-t border-navy/8 pt-5 text-xs text-ink/40">
            <p>Lambo Code Academy. Operated under Lambo Code.</p>
          </div>
        </div>
      </Container>
    </div>
  );
}
