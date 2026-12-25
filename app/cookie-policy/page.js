import Link from "next/link";
import { Container } from "@/components/ui/Container";

export const metadata = {
  title: "Cookie Policy",
  description:
    "Lambo Code Academy Cookie Policy — how we use cookies and how to manage them.",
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

export default function CookiePolicyPage() {
  return (
    <div className="bg-surface">
      <div className="bg-navy text-white">
        <Container className="py-12 lg:py-16">
          <p className="text-sm font-semibold uppercase tracking-wide text-orange">
            Legal
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            Cookie Policy
          </h1>
          <p className="mt-3 text-white/60">Effective date: {EFFECTIVE_DATE}</p>
        </Container>
      </div>

      <Container size="narrow" className="py-12 lg:py-16">
        <div className="rounded-xl border border-navy/10 bg-white px-6 py-8 sm:px-10 sm:py-10">
          <p className="text-sm text-ink/60">
            This Cookie Policy explains what cookies are, which cookies{" "}
            <strong className="text-navy">Lambo Code Academy</strong> uses, and how
            you can manage them.
          </p>

          <div className="mt-10 space-y-10">

            <Section id="what-are-cookies" title="1. What are cookies?">
              <p>
                Cookies are small text files that a website places on your device when
                you visit. They are widely used to make websites work, improve
                performance, and provide information to site owners.
              </p>
            </Section>

            <Section id="essential-cookies" title="2. Essential cookies and authentication sessions">
              <p>
                Lambo Code Academy uses essential cookies and browser storage to manage
                authenticated sessions. When you sign in, Supabase sets secure session
                tokens in your browser so you remain signed in as you navigate the
                platform.
              </p>
              <p>
                These cookies are strictly necessary for the platform to function. They
                are not used for advertising or tracking and are not shared with third
                parties for marketing purposes.
              </p>
              <p>
                Examples of essential cookies we set:
              </p>
              <ul className="ml-5 list-disc space-y-1">
                <li>
                  <strong>Supabase authentication tokens</strong> — maintain your signed-in
                  session. Set by Supabase infrastructure when you sign in.
                </li>
              </ul>
            </Section>

            <Section id="analytics-cookies" title="3. Analytics and optional cookies">
              <p>
                We do not currently use third-party analytics tools (such as Google
                Analytics) or advertising cookies. If we introduce optional or analytics
                cookies in future, this policy will be updated and you will be informed
                before those cookies are set.
              </p>
            </Section>

            <Section id="third-party" title="4. Third-party cookies">
              <p>
                When you use the payment flow powered by Flutterwave, Flutterwave may
                set its own cookies on their hosted payment pages. Those cookies are
                governed by{" "}
                <a
                  href="https://flutterwave.com/us/privacy-policy"
                  className="font-medium text-orange hover:text-orange-dark"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Flutterwave&apos;s Privacy Policy
                </a>
                .
              </p>
            </Section>

            <Section id="managing-cookies" title="5. How to manage cookies">
              <p>
                You can control cookies through your browser settings. Most browsers
                allow you to view, block, or delete cookies. The steps vary by browser —
                use your browser&apos;s help documentation for guidance.
              </p>
              <p>
                Blocking or deleting the essential session cookies will sign you out of
                your account and prevent you from remaining signed in.
              </p>
              <p>
                Common browser cookie settings pages:
              </p>
              <ul className="ml-5 list-disc space-y-1">
                <li>Chrome: Settings → Privacy and security → Cookies and other site data</li>
                <li>Firefox: Settings → Privacy &amp; Security → Cookies and Site Data</li>
                <li>Safari: Preferences → Privacy → Manage Website Data</li>
                <li>Edge: Settings → Cookies and site permissions → Cookies and site data</li>
              </ul>
            </Section>

            <Section id="changes" title="6. Changes to this policy">
              <p>
                We may update this Cookie Policy if our use of cookies changes. Any
                changes will be published at this URL with an updated effective date.
              </p>
            </Section>

            <Section id="contact" title="7. Contact">
              <p>
                For questions about our use of cookies, use our{" "}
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
