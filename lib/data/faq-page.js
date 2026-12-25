/**
 * Full FAQ data for the /faqs page, organised by category.
 * Answers reflect only what is actually implemented or intended by design —
 * nothing is invented or assumed.
 */

export const faqCategories = [
  {
    id: "getting-started",
    label: "Getting Started",
    icon: "BookOpen",
    items: [
      {
        q: "What is Lambo Code Academy?",
        a: "Lambo Code Academy is an online technology learning platform by Lambo Code. We offer practical, recorded courses designed for learners across Africa and beyond.",
      },
      {
        q: "How do I create an account?",
        a: "Click Get Started or Register at the top of the page. Enter your full name, email address and a password. You will receive a confirmation email — click the link in it to activate your account before signing in.",
      },
      {
        q: "Is registration free?",
        a: "Yes. Creating an account is completely free. You only pay when you choose to enroll in a course.",
      },
      {
        q: "Do I need any prior experience to register?",
        a: "No. Anyone can create an account. Prior experience requirements vary by course — check the prerequisites on each course page before enrolling.",
      },
      {
        q: "I did not receive a confirmation email. What should I do?",
        a: "Check your spam or junk folder. If the email is not there, try registering again or contact us at the email address on our Contact page.",
      },
    ],
  },
  {
    id: "courses-learning",
    label: "Courses and Learning",
    icon: "Video",
    items: [
      {
        q: "How are courses delivered?",
        a: "All courses are delivered as recorded video lessons. There are no live classes. You watch lessons in your own time, pause and resume whenever you need, and rewatch as many times as you like.",
      },
      {
        q: "Can I learn at my own pace?",
        a: "Yes. Because every lesson is recorded, there are no scheduled class times. You study when it suits you and move through the course as quickly or as slowly as you need.",
      },
      {
        q: "What do courses include?",
        a: "Each course includes recorded video lessons, a structured curriculum broken into modules, learning objectives, the skills you will gain, prerequisites, and supporting materials. Some courses include course-specific FAQs on the course detail page.",
      },
      {
        q: "Are courses project-based?",
        a: "Yes. Lambo Code Academy courses are built around practical, real-world projects. You finish each course having built something you can show, not just having watched slides.",
      },
      {
        q: "What skill levels do you offer?",
        a: "Courses are available at Beginner, Intermediate and Advanced levels. Each course page shows its level clearly so you can choose the right starting point.",
      },
      {
        q: "How do I find the right course for me?",
        a: "Visit the Courses page and use the category and skill-level filters to narrow down the catalogue. Each course page includes a full description, learning objectives, prerequisites and curriculum so you can decide before enrolling.",
      },
    ],
  },
  {
    id: "payments-pricing",
    label: "Payments and Pricing",
    icon: "Wallet",
    items: [
      {
        q: "How does pricing work?",
        a: "Each course has its own price. You purchase individual courses — there is no compulsory monthly subscription. Prices are listed in both NGN and USD on every course and pricing page.",
      },
      {
        q: "What is the minimum course price?",
        a: "The minimum course price is ₦16,000 NGN. USD prices are set independently for each course — they are not converted from NGN using an exchange rate.",
      },
      {
        q: "What currencies are supported?",
        a: "NGN (Nigerian Naira) and USD (US Dollar). You can switch between currencies on the course and pricing pages to see prices in your preferred currency.",
      },
      {
        q: "How are payments processed?",
        a: "Payments are processed securely through Flutterwave. Flutterwave supports cards and a range of local payment methods. The specific options available to you depend on your region.",
      },
      {
        q: "Is there a subscription or monthly fee?",
        a: "No. There is no compulsory subscription. You pay per course, not per month.",
      },
      {
        q: "Are prices subject to change?",
        a: "Course prices may be updated. The price shown on the course page at the time you enroll is the price you pay.",
      },
    ],
  },
  {
    id: "student-accounts",
    label: "Student Accounts",
    icon: "User",
    items: [
      {
        q: "How do I sign in?",
        a: "Go to the Sign In page and enter the email address and password you registered with. If you have forgotten your password, use the Forgot password link on the sign-in page.",
      },
      {
        q: "How do I reset my password?",
        a: "On the sign-in page, click Forgot password. Enter your registered email address and we will send you a password reset link. Check your inbox and spam folder. The link will take you to a page where you can set a new password.",
      },
      {
        q: "Can I update my name or email address?",
        a: "Profile update functionality will be available in your dashboard. Email address changes may require re-verification for security.",
      },
      {
        q: "How do I delete my account?",
        a: "To request account deletion, contact us using the email address on our Contact page.",
      },
    ],
  },
  {
    id: "course-access",
    label: "Course Access",
    icon: "ShieldCheck",
    items: [
      {
        q: "When can I access a course after paying?",
        a: "Your course becomes available in your dashboard as soon as your payment is verified. This normally happens promptly after a successful payment.",
      },
      {
        q: "Where do I find my purchased courses?",
        a: "Sign in and go to your Dashboard. Your enrolled courses will appear there after payment is verified.",
      },
      {
        q: "What happens if my payment fails?",
        a: "If your payment does not go through, you will not be charged and you will not be enrolled. Try again or use a different payment method. Contact us if the problem persists.",
      },
      {
        q: "Can I access a course from multiple devices?",
        a: "Yes. Sign in to your account on any device with an internet connection to access your courses.",
      },
      {
        q: "Can learners outside Africa enroll?",
        a: "Yes. Lambo Code Academy is open to learners worldwide. International students can pay in USD.",
      },
    ],
  },
  {
    id: "technical-support",
    label: "Technical Support",
    icon: "LifeBuoy",
    items: [
      {
        q: "What do I need to take a course?",
        a: "A computer or mobile device with a modern web browser and a stable internet connection. Some courses may require specific free tools — these are listed in the course prerequisites.",
      },
      {
        q: "What browsers are supported?",
        a: "Current versions of Chrome, Firefox, Safari and Edge. We recommend keeping your browser up to date.",
      },
      {
        q: "I am having a technical problem. What should I do?",
        a: "First try refreshing the page or clearing your browser cache. If the problem continues, contact us through the Contact page with a description of the issue, the page you were on, and your browser and device.",
      },
      {
        q: "How do I contact support?",
        a: "Use the Contact page on this website. Fill in the form with your name, email, subject and a description of your question or issue.",
      },
    ],
  },
];

/** Flat list of all FAQ items — useful for search filtering. */
export function getAllFaqItems() {
  return faqCategories.flatMap((cat) =>
    cat.items.map((item) => ({ ...item, categoryId: cat.id, categoryLabel: cat.label })),
  );
}
