import Link from "next/link";
import {
  Video,
  Wrench,
  CalendarClock,
  BookOpen,
  Users,
  Target,
  Globe,
  Wallet,
  User,
} from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { CTASection } from "@/components/sections/CTASection";
import { siteConfig } from "@/lib/config/site";

export const metadata = {
  title: "About",
  description:
    "Learn about Lambo Code Academy — an online technology learning platform by Lambo Code, focused on practical, affordable, recorded courses for learners across Africa and beyond.",
};

/* ── Page banner ─────────────────────────────────────────────── */
function PageBanner() {
  return (
    <div className="bg-navy text-white">
      <Container className="py-14 lg:py-20">
        <p className="text-sm font-semibold uppercase tracking-wide text-orange">
          About us
        </p>
        <h1 className="mt-3 max-w-2xl text-4xl font-bold tracking-tight sm:text-5xl">
          Technology education that is built to reach further
        </h1>
        <p className="mt-5 max-w-xl text-lg text-white/70">
          Lambo Code Academy is an online learning platform by{" "}
          <span className="font-semibold text-white">Lambo Code</span>, created
          to make practical technology skills accessible to learners across
          Africa and beyond.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button href="/courses" variant="accent" size="lg">
            Browse courses
          </Button>
          <Button href="/register" variant="light" size="lg">
            Get started free
          </Button>
        </div>
      </Container>
    </div>
  );
}

/* ── What we are ─────────────────────────────────────────────── */
function WhoWeAre() {
  return (
    <section aria-labelledby="who-heading" className="bg-white">
      <Container className="py-16 lg:py-24">
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center lg:gap-16">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-orange">
              What we are
            </p>
            <h2
              id="who-heading"
              className="mt-3 text-3xl font-bold tracking-tight text-navy sm:text-4xl"
            >
              An academy built on practical learning
            </h2>
            <div className="mt-5 space-y-4 text-ink/70">
              <p>
                Lambo Code Academy is an online technology learning platform
                established by{" "}
                <span className="font-medium text-navy">Lambo Code</span>.
                Everything we do is focused on one goal: giving learners the
                practical skills they need to build real things with technology.
              </p>
              <p>
                We believe that quality technology education should be
                accessible — in terms of both price and format. Our courses are
                delivered as recorded lessons so you can learn on your schedule,
                revisit topics as many times as you need, and progress at a pace
                that works for you.
              </p>
              <p>
                Lambo Code Academy starts with learners across Africa in mind,
                and welcomes students from anywhere in the world. Courses are
                priced in both NGN and USD, with each price set independently.
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-navy p-8 text-white">
            <p className="text-sm font-semibold uppercase tracking-wide text-orange">
              Our focus
            </p>
            <ul className="mt-6 space-y-4">
              {[
                {
                  icon: Target,
                  title: "Practical skills",
                  text: "Every course is built around real tasks, not just theory.",
                },
                {
                  icon: Globe,
                  title: "African and international learners",
                  text: "Designed for Africa, open to the world.",
                },
                {
                  icon: Wallet,
                  title: "Affordable pricing",
                  text: "Individual course purchases — no forced subscription.",
                },
                {
                  icon: Video,
                  title: "Recorded, flexible lessons",
                  text: "Watch on your schedule, as many times as you need.",
                },
              ].map(({ icon: Icon, title, text }) => (
                <li key={title} className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10 text-orange">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-semibold text-white">{title}</p>
                    <p className="text-sm text-white/70">{text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Container>
    </section>
  );
}

/* ── Mission ─────────────────────────────────────────────────── */
function Mission() {
  return (
    <section aria-labelledby="mission-heading" className="bg-surface">
      <Container className="py-16 lg:py-24">
        <SectionHeading
          eyebrow="Our mission"
          title="Make quality technology education accessible"
          description="Too many people want to build technology skills but face barriers — cost, rigid schedules, or courses that never move beyond slides. Lambo Code Academy exists to change that."
        />
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              icon: Wallet,
              title: "Priced to be reachable",
              text: "Courses start from ₦16,000. Each price is set independently for NGN and USD — no assumed exchange rate.",
            },
            {
              icon: Wrench,
              title: "Built around doing",
              text: "Lessons are structured so you build real things. Theory supports practice, not the other way round.",
            },
            {
              icon: CalendarClock,
              title: "On your schedule",
              text: "Recorded lessons mean there are no live sessions to miss. Study when it suits you.",
            },
            {
              icon: BookOpen,
              title: "Clear progression",
              text: "Courses are structured from foundations upward, so you always know what to learn next.",
            },
            {
              icon: Users,
              title: "For African learners first",
              text: "Built with the African learner context in mind, then extended to the rest of the world.",
            },
            {
              icon: Globe,
              title: "Open to everyone",
              text: "Anyone with an internet connection and the motivation to learn can enroll from any country.",
            },
          ].map(({ icon: Icon, title, text }) => (
            <Card key={title} className="p-6">
              <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-orange/15 text-orange">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-base font-semibold text-navy">{title}</h3>
              <p className="mt-2 text-sm text-ink/70">{text}</p>
            </Card>
          ))}
        </div>
      </Container>
    </section>
  );
}

/* ── Learning approach ───────────────────────────────────────── */
function LearningApproach() {
  const steps = [
    {
      number: "01",
      title: "Recorded video lessons",
      text: "Every course is delivered through recorded lessons you can watch, pause, rewind and rewatch as many times as you need.",
    },
    {
      number: "02",
      title: "Practical, project-based work",
      text: "Lessons are designed around building real things. You finish each course with work you have produced yourself, not just notes.",
    },
    {
      number: "03",
      title: "Self-paced study",
      text: "There are no fixed class times. You study when you want, as fast or as slowly as you need.",
    },
    {
      number: "04",
      title: "Individual course purchases",
      text: "Buy only the course you want. There is no compulsory monthly subscription — you pay per course, not per month.",
    },
  ];

  return (
    <section aria-labelledby="approach-heading" className="bg-white">
      <Container className="py-16 lg:py-24">
        <SectionHeading
          eyebrow="How we teach"
          title="The Lambo Code Academy learning approach"
          align="left"
        />
        <div className="mt-10 grid gap-6 sm:grid-cols-2">
          {steps.map((s) => (
            <div
              key={s.number}
              className="flex gap-5 rounded-xl border border-navy/10 bg-surface p-6"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-navy text-sm font-bold text-white">
                {s.number}
              </span>
              <div>
                <h3 className="font-semibold text-navy">{s.title}</h3>
                <p className="mt-1 text-sm text-ink/70">{s.text}</p>
              </div>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}

/* ── Instructor ──────────────────────────────────────────────── */
function InstructorSection() {
  return (
    <section aria-labelledby="instructor-heading" className="bg-surface">
      <Container className="py-16 lg:py-24">
        <SectionHeading
          eyebrow="Instructor"
          title="Instructor-led by the academy founder"
          description="Lambo Code Academy is a founder-led academy. All courses are designed and delivered by the founder of Lambo Code."
        />
        <div className="mx-auto mt-10 max-w-2xl rounded-2xl border border-navy/10 bg-white p-8">
          <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:text-left">
            <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-navy/8 text-navy/40">
              <User className="h-10 w-10" aria-hidden="true" />
            </span>
            <div>
              <p className="text-lg font-semibold text-navy">
                Lambo Code — Founder &amp; Instructor
              </p>
              <p className="mt-2 text-sm text-ink/70">
                Lambo Code Academy is built and run by the founder of Lambo
                Code. Every course is personally designed to reflect practical,
                real-world technology work — not generic slide decks. The
                instructor brings direct professional experience into every
                lesson.
              </p>
              <p className="mt-3 text-xs text-ink/40">
                Instructor profile will be expanded as the academy grows.
              </p>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

/* ── Lambo Code relationship ─────────────────────────────────── */
function LamboCodeRelationship() {
  return (
    <section aria-labelledby="parent-heading" className="bg-white">
      <Container className="py-14 lg:py-20">
        <div className="mx-auto max-w-3xl rounded-2xl bg-navy px-8 py-10 text-white">
          <p className="text-sm font-semibold uppercase tracking-wide text-orange">
            Our parent brand
          </p>
          <h2
            id="parent-heading"
            className="mt-3 text-2xl font-bold sm:text-3xl"
          >
            Part of Lambo Code
          </h2>
          <p className="mt-4 text-white/70">
            Lambo Code Academy is the education arm of{" "}
            <span className="font-semibold text-white">Lambo Code</span>.
            Lambo Code is focused on building technology products and sharing
            practical knowledge with the developer community. The academy
            extends that mission into structured, affordable learning.
          </p>
          <p className="mt-4 text-white/70">
            The academy and Lambo Code share the same commitment: technology
            skills that are real, practical, and within reach.
          </p>
        </div>
      </Container>
    </section>
  );
}

/* ── Page ────────────────────────────────────────────────────── */
export default function AboutPage() {
  return (
    <>
      <PageBanner />
      <WhoWeAre />
      <Mission />
      <LearningApproach />
      <InstructorSection />
      <LamboCodeRelationship />
      <CTASection />
    </>
  );
}
