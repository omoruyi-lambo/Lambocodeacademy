import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { siteConfig } from "@/lib/config/site";

export const metadata = {
  title: "Privacy Policy",
  description:
    "Lambo Code Academy Privacy Policy — how we collect, use and protect your personal information.",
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

export default function PrivacyPolicyPage() {
  return (
    <div className="bg-surface">
      {/* Banner */}
      <div className="bg-navy text-white">
        <Container className="py-12 lg:py-16">
          <p className="text-sm font-semibold uppercase tracking-wide text-orange">
            Legal
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            Privacy Policy
          </h1>
          <p className="mt-3 text-white/60">
            Effective date: {EFFECTIVE_DATE}
          </p>
        </Container>
      </div>

      <Container size="narrow" className="py-12 lg:py-16">
        <div className="rounded-xl border border-navy/10 bg-white px-6 py-8 sm:px-10 sm:py-10">
          <p className="text-sm text-ink/60">
            Lambo Code Academy is operated under <strong className="text-navy">Lambo Code</strong>.
            This Privacy Policy explains what personal information we collect when you use
            our website and services, how we use it, and your rights regarding that
            information. Please read it carefully before registering or using our platform.
          </p>

          <div className="mt-10 space-y-10">

            <Section id="information-collected" title="1. Information we collect">
              <p>
                <strong>Registration information.</strong> When you create an account we
                collect your full name, email address, and the password you set (stored
                securely by Supabase — we do not store plaintext passwords).
              </p>
              <p>
                <strong>Profile information.</strong> After registration a student profile
                row is created containing your name, email address, and your account role
                (always set to &ldquo;student&rdquo; on registration).
              </p>
              <p>
                <strong>Course and payment information.</strong> When you purchase a course
                we collect information related to that transaction. Payment card details are
                handled directly by Flutterwave and are not stored on our servers. We
                retain a record of which courses you have purchased and the status of those
                transactions.
              </p>
              <p>
                <strong>Usage information.</strong> We may collect basic technical
                information such as browser type, device type, and pages visited in order
                to operate and improve the platform. We do not currently operate
                third-party analytics tools.
              </p>
            </Section>

            <Section id="how-we-use" title="2. How we use your information">
              <p>We use the information we collect to:</p>
              <ul className="ml-5 list-disc space-y-1">
                <li>Create and manage your student account.</li>
                <li>Verify your identity when you sign in.</li>
                <li>Grant access to courses you have purchased after payment is verified.</li>
                <li>Send transactional emails (account confirmation, password reset).</li>
                <li>Respond to support enquiries you send us.</li>
                <li>Improve and maintain the platform.</li>
              </ul>
              <p>
                We do not sell your personal information to third parties. We do not use
                your information for advertising purposes.
              </p>
            </Section>

            <Section id="supabase" title="3. Supabase authentication and database hosting">
              <p>
                Lambo Code Academy uses{" "}
                <a
                  href="https://supabase.com"
                  className="font-medium text-orange hover:text-orange-dark"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Supabase
                </a>{" "}
                to manage authentication and store student profile data. Supabase is a
                third-party service with its own{" "}
                <a
                  href="https://supabase.com/privacy"
                  className="font-medium text-orange hover:text-orange-dark"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Privacy Policy
                </a>
                . Your authentication credentials and profile data are stored in Supabase
                infrastructure. Row-level security policies are applied so that you can
                only access your own data.
              </p>
            </Section>

            <Section id="flutterwave" title="4. Flutterwave payment processing">
              <p>
                When payment processing is enabled, payments are processed by{" "}
                <a
                  href="https://flutterwave.com"
                  className="font-medium text-orange hover:text-orange-dark"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Flutterwave
                </a>
                , a third-party payment provider. Payment card data is submitted directly
                to Flutterwave and is not stored on our servers. Flutterwave has its own{" "}
                <a
                  href="https://flutterwave.com/us/privacy-policy"
                  className="font-medium text-orange hover:text-orange-dark"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Privacy Policy
                </a>
                . We receive a transaction confirmation and status from Flutterwave to
                determine whether to grant course access.
              </p>
            </Section>

            <Section id="cookies" title="5. Cookies and session handling">
              <p>
                We use essential cookies and browser storage to maintain your authenticated
                session. These are necessary for the platform to function — without them
                you cannot remain signed in.
              </p>
              <p>
                We do not currently use advertising cookies, tracking pixels, or
                third-party analytics cookies. If this changes in future, this policy will
                be updated before those tools are deployed.
              </p>
              <p>
                You can manage or delete cookies through your browser settings. Doing so
                will sign you out of your account. See our{" "}
                <Link
                  href="/cookie-policy"
                  className="font-medium text-orange hover:text-orange-dark"
                >
                  Cookie Policy
                </Link>{" "}
                for more detail.
              </p>
            </Section>

            <Section id="retention" title="6. Data retention and deletion">
              <p>
                We retain your account and profile information for as long as your account
                is active. If you request account deletion, we will delete or anonymise
                your personal data from our systems, subject to any legal obligations that
                may require us to retain certain records.
              </p>
              <p>
                To request deletion of your account and data, contact us using the email
                address at the bottom of this page.
              </p>
            </Section>

            <Section id="security" title="7. Security">
              <p>
                We take reasonable technical measures to protect your personal information,
                including encrypted data transmission (HTTPS), secure password storage via
                Supabase, and row-level security on the database.
              </p>
              <p>
                No system is completely secure. We cannot guarantee absolute security of
                data transmitted over the internet. We do not claim any specific security
                certification.
              </p>
            </Section>

            <Section id="third-parties" title="8. Third-party services">
              <p>
                Our platform relies on the following third-party services, each with their
                own privacy practices:
              </p>
              <ul className="ml-5 list-disc space-y-1">
                <li>
                  <strong>Supabase</strong> — authentication and data storage.
                </li>
                <li>
                  <strong>Flutterwave</strong> — payment processing (when enabled).
                </li>
                <li>
                  <strong>Vercel</strong> — web hosting and deployment.
                </li>
                <li>
                  <strong>Unsplash</strong> — photography used on the platform.
                </li>
              </ul>
              <p>
                We are not responsible for the privacy practices of these third-party
                services. We encourage you to read their policies directly.
              </p>
            </Section>

            <Section id="rights" title="9. Your rights">
              <p>
                Depending on your location, you may have rights regarding your personal
                information, including the right to access, correct, or delete it. To
                exercise any of these rights, contact us at the address below.
              </p>
              <p>
                We will respond to requests as promptly as we reasonably can. We do not
                claim compliance with any specific data protection regulatory framework
                without having verified such compliance.
              </p>
            </Section>

            <Section id="contact" title="10. How to contact us">
              <p>
                For privacy-related enquiries or data requests, contact us at:
              </p>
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
                <p className="text-ink/50">
                  [OWNER REVIEW REQUIRED: add contact email]
                </p>
              )}
            </Section>

            <Section id="changes" title="11. Changes to this policy">
              <p>
                We may update this Privacy Policy from time to time. When we do, the
                revised version will be published at this URL with an updated effective
                date. We encourage you to review this policy periodically.
              </p>
            </Section>

          </div>

          <div className="mt-10 border-t border-navy/8 pt-6 text-xs text-ink/40">
            <p>Lambo Code Academy. Operated under Lambo Code.</p>
            <p className="mt-1">
              Questions?{" "}
              <Link href="/contact" className="text-orange hover:text-orange-dark">
                Contact us
              </Link>
              .
            </p>
          </div>
        </div>
      </Container>
    </div>
  );
}
