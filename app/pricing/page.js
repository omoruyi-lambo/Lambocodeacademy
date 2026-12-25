import { CheckCircle2, ArrowRight } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { CTASection } from "@/components/sections/CTASection";
import { PricingCourseList } from "@/components/pricing/PricingCourseList";
import { getPublishedCourses } from "@/lib/data/courses";
import { siteConfig } from "@/lib/config/site";

export const metadata = {
  title: "Pricing",
  description:
    "Lambo Code Academy courses are priced individually — no monthly subscription required. See NGN and USD prices for every published course.",
};

/* ── Banner ──────────────────────────────────────────────────── */
function PricingBanner() {
  return (
    <div className="bg-navy text-white">
      <Container className="py-14 lg:py-20">
        <p className="text-sm font-semibold uppercase tracking-wide text-orange">
          Pricing
        </p>
        <h1 className="mt-3 max-w-2xl text-4xl font-bold tracking-tight sm:text-5xl">
          Simple, transparent course pricing
        </h1>
        <p className="mt-5 max-w-xl text-lg text-white/70">
          Buy only the course you need. No subscription, no hidden fees.
          Prices are shown in both NGN and USD — each price is set
          independently.
        </p>
      </Container>
    </div>
  );
}

/* ── How pricing works ───────────────────────────────────────── */
function HowPricingWorks() {
  return (
    <section aria-labelledby="pricing-model-heading" className="bg-white">
      <Container className="py-16 lg:py-20">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-start lg:gap-16">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-orange">
              How it works
            </p>
            <h2
              id="pricing-model-heading"
              className="mt-3 text-3xl font-bold tracking-tight text-navy sm:text-4xl"
            >
              Pay per course — nothing else
            </h2>
            <div className="mt-5 space-y-4 text-ink/70">
              <p>
                Lambo Code Academy uses individual course pricing. You browse
                the catalogue, choose the course you want, and pay for that
                course alone. There is no compulsory monthly subscription.
              </p>
              <p>
                Prices are listed in both{" "}
                <span className="font-medium text-navy">NGN (Nigerian Naira)</span>{" "}
                and{" "}
                <span className="font-medium text-navy">USD (US Dollar)</span>.
                Each currency price is configured independently — we do not
                convert prices using an assumed exchange rate.
              </p>
              <p>
                The minimum NGN price for any course is{" "}
                <span className="font-semibold text-navy">
                  ₦{siteConfig.minCoursePrice.NGN.toLocaleString("en-NG")}
                </span>
                .
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {[
              "Purchase individual courses — no forced subscription",
              "Prices in NGN and USD, set independently",
              `Minimum course price is ₦${siteConfig.minCoursePrice.NGN.toLocaleString("en-NG")}`,
              "Secure checkout via Flutterwave",
              "Access granted after payment is verified",
              "Learn at your own pace after enrolling",
            ].map((point) => (
              <div key={point} className="flex items-start gap-3">
                <CheckCircle2
                  className="mt-0.5 h-5 w-5 shrink-0 text-orange"
                  aria-hidden="true"
                />
                <p className="text-sm text-ink/80">{point}</p>
              </div>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}

/* ── After payment ───────────────────────────────────────────── */
function AfterPayment() {
  const steps = [
    {
      step: "01",
      title: "Payment is verified",
      text: "Once Flutterwave confirms your payment, the course is linked to your account. This happens promptly after a successful transaction.",
    },
    {
      step: "02",
      title: "Course appears in your dashboard",
      text: "Sign in and go to your Dashboard. Your enrolled course will be listed there and ready to open.",
    },
    {
      step: "03",
      title: "Start learning",
      text: "Open your course, work through the recorded lessons at your own pace, and revisit any lesson as many times as you need.",
    },
  ];

  return (
    <section aria-labelledby="after-payment-heading" className="bg-surface">
      <Container className="py-16 lg:py-20">
        <SectionHeading
          eyebrow="After you pay"
          title="What happens after payment"
          description="Your course access is granted only after your payment is verified — never before."
        />
        <ol className="mt-10 grid gap-5 sm:grid-cols-3">
          {steps.map((s) => (
            <li
              key={s.step}
              className="rounded-xl border border-navy/10 bg-white p-6"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy text-sm font-bold text-white">
                {s.step}
              </span>
              <h3 className="mt-4 font-semibold text-navy">{s.title}</h3>
              <p className="mt-2 text-sm text-ink/70">{s.text}</p>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}

/* ── Course prices ───────────────────────────────────────────── */
function CoursePrices({ courses }) {
  return (
    <section aria-labelledby="course-prices-heading" className="bg-white">
      <Container className="py-16 lg:py-20">
        <SectionHeading
          eyebrow="Course catalogue"
          title="Current course prices"
          description="Prices below are from published courses. Use the currency toggle to view NGN or USD prices. Prices may be updated — the price shown on each course page at the time of enrollment is the price charged."
        />
        <PricingCourseList courses={courses} />
        <div className="mt-10 text-center">
          <Button href="/courses" variant="outline">
            Browse full catalogue
          </Button>
        </div>
      </Container>
    </section>
  );
}

/* ── Payment notice ──────────────────────────────────────────── */
function PaymentNotice() {
  return (
    <section className="bg-surface">
      <Container className="py-10">
        <Card className="p-6">
          <p className="text-sm font-semibold text-navy">Payment information</p>
          <p className="mt-2 text-sm text-ink/70">
            Payments are processed through{" "}
            <span className="font-medium text-navy">Flutterwave</span>. The
            payment options available to you depend on your region and
            Flutterwave&apos;s supported methods. Course access is granted only
            after payment is confirmed — never before.
          </p>
          <p className="mt-3 text-sm text-ink/70">
            If you have questions about pricing or payments, visit our{" "}
            <a
              href="/faqs#payments-pricing"
              className="font-medium text-orange hover:text-orange-dark"
            >
              FAQ page
            </a>{" "}
            or use the{" "}
            <a
              href="/contact"
              className="font-medium text-orange hover:text-orange-dark"
            >
              Contact page
            </a>
            .
          </p>
        </Card>
      </Container>
    </section>
  );
}

/* ── Page ────────────────────────────────────────────────────── */
export default function PricingPage() {
  const courses = getPublishedCourses();

  return (
    <>
      <PricingBanner />
      <HowPricingWorks />
      <CoursePrices courses={courses} />
      <AfterPayment />
      <PaymentNotice />
      <CTASection />
    </>
  );
}
