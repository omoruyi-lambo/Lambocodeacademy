import { Mail, MapPin, MessageSquare } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Card } from "@/components/ui/Card";
import { CTASection } from "@/components/sections/CTASection";
import { ContactForm } from "@/components/contact/ContactForm";
import { siteConfig } from "@/lib/config/site";

export const metadata = {
  title: "Contact",
  description:
    "Get in touch with Lambo Code Academy. Use our contact form for questions about courses, payments, your account, or technical support.",
};

/* ── Contact detail item ─────────────────────────────────────── */
function ContactDetail({ icon: Icon, label, value, href }) {
  return (
    <div className="flex items-start gap-3">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-orange/15 text-orange">
        <Icon className="h-4 w-4" aria-hidden="true" />
      </span>
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-ink/50">
          {label}
        </p>
        {href ? (
          <a
            href={href}
            className="mt-0.5 text-sm font-medium text-navy hover:text-orange transition-colors"
          >
            {value}
          </a>
        ) : (
          <p className="mt-0.5 text-sm text-navy">{value}</p>
        )}
      </div>
    </div>
  );
}

/* ── Page ────────────────────────────────────────────────────── */
export default function ContactPage() {
  const { email, location } = siteConfig.contact;

  // WhatsApp: only render if a real number is configured.
  // Set siteConfig.contact.whatsapp to a real number string to enable.
  const whatsapp = siteConfig.contact.whatsapp ?? null;

  return (
    <>
      {/* Banner */}
      <div className="bg-navy text-white">
        <Container className="py-14 lg:py-20">
          <p className="text-sm font-semibold uppercase tracking-wide text-orange">
            Contact us
          </p>
          <h1 className="mt-3 max-w-2xl text-4xl font-bold tracking-tight sm:text-5xl">
            We&apos;re here to help
          </h1>
          <p className="mt-5 max-w-xl text-lg text-white/70">
            Have a question about a course, a payment, or your account? Fill in
            the form or use the contact details below.
          </p>
        </Container>
      </div>

      {/* Main content */}
      <div className="bg-surface">
        <Container className="py-14 lg:py-20">
          <div className="grid gap-12 lg:grid-cols-[1fr_380px]">

            {/* Form column */}
            <section aria-labelledby="form-heading">
              <h2
                id="form-heading"
                className="text-2xl font-bold text-navy"
              >
                Send us a message
              </h2>
              <p className="mt-2 text-sm text-ink/60">
                Fill in the form below and we will get back to you as soon as
                we can.
              </p>
              <div className="mt-6">
                <ContactForm />
              </div>

              {/* Setup notice — visible in development until email is wired */}
              {process.env.NODE_ENV !== "production" && (
                <div className="mt-6 rounded-lg border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800">
                  <strong>Developer note:</strong> The contact form API route
                  ({" "}<code>/api/contact/route.js</code>) is prepared but
                  requires an email provider. Set{" "}
                  <code>CONTACT_EMAIL_TO</code>,{" "}
                  <code>CONTACT_FROM_EMAIL</code>, and{" "}
                  <code>EMAIL_PROVIDER_KEY</code> in{" "}
                  <code>.env.local</code> and wire up your provider.
                </div>
              )}
            </section>

            {/* Info column */}
            <aside aria-label="Contact information">
              <Card className="p-7">
                <h2 className="text-lg font-semibold text-navy">
                  Contact information
                </h2>
                <div className="mt-6 space-y-5">
                  {email && (
                    <ContactDetail
                      icon={Mail}
                      label="Email"
                      value={email}
                      href={`mailto:${email}`}
                    />
                  )}
                  {location && (
                    <ContactDetail
                      icon={MapPin}
                      label="Location"
                      value={location}
                    />
                  )}
                  {whatsapp && (
                    <ContactDetail
                      icon={MessageSquare}
                      label="WhatsApp"
                      value={whatsapp}
                      href={`https://wa.me/${whatsapp.replace(/\D/g, "")}`}
                    />
                  )}
                </div>

                <div className="mt-7 border-t border-navy/8 pt-5">
                  <p className="text-xs font-semibold uppercase tracking-wide text-ink/50">
                    Response time
                  </p>
                  <p className="mt-1.5 text-sm text-ink/70">
                    We aim to respond to all enquiries as soon as possible.
                    Response times may vary.
                  </p>
                </div>

                <div className="mt-5 border-t border-navy/8 pt-5">
                  <p className="text-xs font-semibold uppercase tracking-wide text-ink/50">
                    Common questions
                  </p>
                  <p className="mt-2 text-sm text-ink/70">
                    You may find an instant answer in our{" "}
                    <a
                      href="/faqs"
                      className="font-medium text-orange hover:text-orange-dark"
                    >
                      FAQ page
                    </a>
                    .
                  </p>
                </div>
              </Card>
            </aside>
          </div>
        </Container>
      </div>

      <CTASection />
    </>
  );
}
