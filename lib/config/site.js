/**
 * Central site configuration for Lambo Code Academy.
 * Keeps brand details, navigation, commerce rules, and configurable
 * contact/social details in one maintainable place.
 */
export const siteConfig = {
  name: "Lambo Code Academy",
  parentBrand: "Lambo Code",
  tagline: "Learn. Create. Build. Grow.",
  description:
    "Lambo Code Academy is an online learning platform by Lambo Code, offering practical, affordable, recorded technology courses for learners across Africa and beyond.",

  // Commerce configuration
  currencies: ["NGN", "USD"],
  defaultCurrency: "NGN",
  // Minimum course price per currency (USD floor to be determined).
  minCoursePrice: { NGN: 16000, USD: null },

  // Primary navigation
  navItems: [
    { label: "Home", href: "/" },
    { label: "Explore Courses", href: "/courses" },
    { label: "Departments", href: "/departments" },
    { label: "About Us", href: "/about" },
    { label: "FAQs", href: "/faqs" },
    { label: "Contact", href: "/contact" },
  ],

  // Footer navigation groups
  footerNav: [
    {
      title: "Learn",
      items: [
        { label: "Courses", href: "/courses" },
        { label: "FAQs", href: "/faqs" },
      ],
    },
    {
      title: "Company",
      items: [
        { label: "About", href: "/about" },
        { label: "Contact", href: "/contact" },
      ],
    },
    {
      title: "Account",
      items: [
        { label: "Sign in", href: "/login" },
        { label: "Get started", href: "/register" },
      ],
    },
    {
      title: "Legal",
      items: [
        { label: "Privacy Policy", href: "/privacy-policy" },
        { label: "Terms and Conditions", href: "/terms" },
        { label: "Refund Policy", href: "/refund-policy" },
        { label: "Cookie Policy", href: "/cookie-policy" },
        { label: "Disclaimer", href: "/disclaimer" },
        { label: "Contact", href: "/contact" },
      ],
    },
  ],

  // EDITABLE: configurable contact details (replace with real values before launch).
  contact: {
    email: "",
    location: "",
  },

  // EDITABLE: configurable social links. Use "#" until real URLs are set.
  social: [
    { label: "X", href: "#" },
    { label: "GitHub", href: "#" },
    { label: "LinkedIn", href: "#" },
    { label: "Instagram", href: "#" },
    { label: "YouTube", href: "#" },
  ],
};
