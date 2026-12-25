/**
 * Centralized content for the homepage sections.
 * Keeping copy and section data here makes the page composable and maintainable.
 * Icon names map to lucide-react icons inside each section component.
 */

export const heroContent = {
  label: "Learn. Build. Grow.",
  heading: "Learn Technology. Build Your Future.",
  description:
    "Build practical technology skills through affordable, recorded courses you can learn at your own pace — designed for learners across Africa and beyond.",
  primaryCta: { label: "Browse Courses", href: "/courses" },
  secondaryCta: { label: "Explore Pricing", href: "/pricing" },
  image:
    "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1200&q=80",
  imageAlt:
    "A young African developer learning on a laptop in a modern study environment",
};

export const benefits = [
  {
    icon: "GraduationCap",
    title: "Expert-led instruction",
    description:
      "Courses are designed and delivered by an experienced practitioner who breaks concepts down clearly.",
  },
  {
    icon: "Wrench",
    title: "Practical project-based learning",
    description:
      "Learn by building real projects so you finish with skills and work you can actually show.",
  },
  {
    icon: "Clock",
    title: "Learn at your own pace",
    description:
      "Recorded lessons mean you study when it suits you, revisiting topics as often as you need.",
  },
  {
    icon: "ShieldCheck",
    title: "Secure course payments",
    description:
      "Pay safely in NGN or USD through Flutterwave, with access granted only after verified payment.",
  },
];

export const whyChooseUs = [
  {
    icon: "Wallet",
    title: "Affordable education",
    description:
      "Quality technology courses priced to be accessible, starting from ₦16,000.",
  },
  {
    icon: "Target",
    title: "Practical knowledge",
    description:
      "Lessons focus on real-world skills and projects, not just theory.",
  },
  {
    icon: "Video",
    title: "Recorded lessons",
    description:
      "Watch, pause and rewatch every lesson on your own schedule.",
  },
  {
    icon: "CalendarClock",
    title: "Flexible learning",
    description:
      "No fixed class times — fit learning around your life and work.",
  },
  {
    icon: "BookOpen",
    title: "Learning materials",
    description:
      "Supporting resources come with each course to reinforce what you learn.",
  },
  {
    icon: "LifeBuoy",
    title: "Student support",
    description:
      "Get help when you need it so you're never stuck on your own.",
  },
];

export const howItWorks = [
  {
    step: "01",
    title: "Create an account",
    description: "Sign up for free to get started — no payment needed to register.",
  },
  {
    step: "02",
    title: "Browse courses",
    description: "Explore practical technology courses and pick what you want to learn.",
  },
  {
    step: "03",
    title: "Purchase securely",
    description: "Pay safely in NGN or USD via Flutterwave at checkout.",
  },
  {
    step: "04",
    title: "Start learning",
    description: "Access your course instantly once your payment is verified.",
  },
];

export const about = {
  heading: "About Lambo Code Academy",
  paragraphs: [
    "Lambo Code Academy is an online learning platform established by Lambo Code, focused on accessible, practical technology education for learners in Africa and beyond.",
    "We believe technology skills should be within reach. Our recorded courses are built around real, hands-on projects so you can learn at your own pace and build confidence as you go.",
  ],
  highlights: [
    { icon: "Video", label: "Recorded lessons" },
    { icon: "Wallet", label: "Affordable pricing" },
    { icon: "Wrench", label: "Practical projects" },
    { icon: "CalendarClock", label: "Flexible schedule" },
  ],
};

export const ctaContent = {
  heading: "Your Tech Journey Starts Here",
  description:
    "Start learning practical technology skills today with affordable, recorded courses you can take at your own pace.",
  primaryCta: { label: "Get Started", href: "/signup" },
  secondaryCta: { label: "Browse Courses", href: "/courses" },
};
