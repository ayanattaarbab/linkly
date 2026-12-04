export const siteConfig = {
  name: "Linkly",
  tagline: "Make Every Link Count.",
  description:
    "Transform long URLs into short, memorable, shareable links. Track clicks, analyze real-time insights, generate custom QR codes, and grow your brand with Linkly.",
  url: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
  shortDomain: process.env.NEXT_PUBLIC_SHORT_DOMAIN || "localhost:3000",
  links: {
    twitter: "https://twitter.com/linklyapp",
    github: "https://github.com/linkly",
  },
  nav: [
    { label: "Features", href: "/#features" },
    { label: "How it works", href: "/#how-it-works" },
    { label: "Analytics", href: "/#analytics" },
    { label: "Pricing", href: "/#pricing" },
    { label: "FAQ", href: "/#faq" },
  ],
  footerLinks: {
    product: [
      { label: "Features", href: "/#features" },
      { label: "Pricing", href: "/#pricing" },
      { label: "Link Management", href: "/#features" },
      { label: "Analytics", href: "/#analytics" },
      { label: "QR Codes", href: "/#features" },
    ],
    company: [
      { label: "About", href: "/about" },
      { label: "Contact", href: "/contact" },
      { label: "Support", href: "mailto:support@linkly.sh" },
    ],
    resources: [
      { label: "Help Center", href: "/help" },
      { label: "API Reference", href: "/docs/api" },
      { label: "Status", href: "/status" },
    ],
    legal: [
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Terms of Service", href: "/terms" },
      { label: "Acceptable Use", href: "/acceptable-use" },
    ],
  },
};
