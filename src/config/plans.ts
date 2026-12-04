export type PlanTier = "free" | "pro";

export interface PlanConfig {
  id: PlanTier;
  name: string;
  tagline: string;
  priceMonthlyPKR: number; // In PKR, configured centrally
  priceMinorPKR: number; // In minor units (Paisa = 100 per PKR)
  limits: {
    activeLinks: number;
    monthlyClicks: number;
    analyticsHistoryDays: number;
    bulkBatchLimit: number;
    apiRateLimitPerHour: number;
  };
  features: {
    customAliases: boolean;
    standardQR: boolean;
    customQRColors: boolean;
    geoAnalytics: boolean;
    deviceAnalytics: boolean;
    referrerAnalytics: boolean;
    bulkCreation: boolean;
    csvExport: boolean;
    apiAccess: boolean;
    prioritySupport: boolean;
    passwordProtection: boolean;
  };
}

export const PLANS: Record<PlanTier, PlanConfig> = {
  free: {
    id: "free",
    name: "Free",
    tagline: "Essential link shortening and tracking for individuals.",
    priceMonthlyPKR: 0,
    priceMinorPKR: 0,
    limits: {
      activeLinks: 50,
      monthlyClicks: 1000,
      analyticsHistoryDays: 30,
      bulkBatchLimit: 0,
      apiRateLimitPerHour: 0,
    },
    features: {
      customAliases: true,
      standardQR: true,
      customQRColors: false,
      geoAnalytics: false,
      deviceAnalytics: false,
      referrerAnalytics: false,
      bulkCreation: false,
      csvExport: false,
      apiAccess: false,
      prioritySupport: false,
      passwordProtection: false,
    },
  },
  pro: {
    id: "pro",
    name: "Pro",
    tagline: "Powerful analytics and bulk tools for teams and creators.",
    priceMonthlyPKR: Number(process.env.PRO_MONTHLY_PRICE_PKR || "3500"),
    priceMinorPKR: Number(process.env.PRO_MONTHLY_AMOUNT_MINOR || "350000"), // 3,500 PKR in Paisas
    limits: {
      activeLinks: 2000,
      monthlyClicks: 100000,
      analyticsHistoryDays: 365,
      bulkBatchLimit: 100,
      apiRateLimitPerHour: 1000,
    },
    features: {
      customAliases: true,
      standardQR: true,
      customQRColors: true,
      geoAnalytics: true,
      deviceAnalytics: true,
      referrerAnalytics: true,
      bulkCreation: true,
      csvExport: true,
      apiAccess: true,
      prioritySupport: true,
      passwordProtection: true,
    },
  },
};

export const RESERVED_SLUGS = new Set([
  "api",
  "app",
  "login",
  "register",
  "verify-email",
  "auth",
  "pricing",
  "features",
  "settings",
  "admin",
  "about",
  "contact",
  "support",
  "terms",
  "privacy",
  "dashboard",
  "links",
  "analytics",
  "qr-codes",
  "billing",
  "favicon",
  "icon",
  "sitemap",
  "robots",
  "checkout",
  "webhook",
]);

export const BLOCKED_KEYWORDS = new Set([
  "casino",
  "gamble",
  "bet",
  "porn",
  "xxx",
  "sex",
  "adult",
  "scam",
  "phish",
  "hack",
  "malware",
  "fake",
  "fraud",
  "steal",
  "fake-money",
  "crypto scam",
  "free money",
  "click here",
  "lottery",
  "loan scam",
  "ransomware",
]);
