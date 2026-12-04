import { ObjectId } from "mongodb";
import { PlanTier } from "@/config/plans";

export type LinkStatus = "active" | "expired" | "disabled";
export type AuthProvider = "credentials" | "google" | "github";

export interface UserDoc {
  _id?: ObjectId;
  name?: string | null;
  email: string;
  emailVerified?: Date | null;
  authProvider?: AuthProvider;
  image?: string | null;
  passwordHash?: string | null;
  plan: PlanTier;
  subscriptionStatus: "free" | "active" | "pending" | "past_due" | "cancelled" | "expired";
  createdAt: Date;
  updatedAt: Date;
  lastLoginAt?: Date;
  apiKey?: string; // Hashed developer API key for Pro
}

export interface LinkDoc {
  _id?: ObjectId;
  userId?: ObjectId | string | null; // null for guest links
  guestIpHash?: string; // For guest rate-limiting
  destinationUrl: string;
  shortCode: string;
  title?: string;
  description?: string;
  tags?: string[];
  status: LinkStatus;
  clicks: number;
  expiresAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
  utm?: {
    source?: string;
    medium?: string;
    campaign?: string;
    term?: string;
    content?: string;
  };
}

export interface ClickEventDoc {
  _id?: ObjectId;
  linkId: ObjectId;
  userId?: ObjectId | null;
  timestamp: Date;
  countryCode?: string;
  countryName?: string;
  city?: string;
  referrerDomain?: string;
  deviceCategory?: "desktop" | "mobile" | "tablet" | "bot" | "other";
  browserFamily?: string;
  operatingSystemFamily?: string;
  isBot?: boolean;
}

export interface SubscriptionDoc {
  _id?: ObjectId;
  userId: ObjectId;
  plan: PlanTier;
  status: "free" | "active" | "pending" | "past_due" | "cancelled" | "expired";
  paymentProvider: "safepay" | "manual";
  providerSubscriptionId?: string;
  providerCustomerId?: string;
  currentPeriodStart?: Date;
  currentPeriodEnd?: Date;
  cancelAtPeriodEnd?: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface PaymentEventDoc {
  _id?: ObjectId;
  userId: ObjectId;
  subscriptionId?: ObjectId;
  providerEventId?: string;
  providerTransactionId: string;
  amount: number; // in Paisas (integer)
  currency: string; // PKR
  status: "pending" | "completed" | "failed" | "cancelled";
  verifiedAt?: Date;
  rawPayload?: Record<string, unknown>;
  createdAt: Date;
}

export interface OtpChallengeDoc {
  _id?: ObjectId;
  email: string;
  codeHash: string;
  expiresAt: Date;
  attempts: number;
  consumedAt?: Date | null;
  resendAvailableAt: Date;
  createdAt: Date;
}

export interface AbuseReportDoc {
  _id?: ObjectId;
  linkId?: ObjectId;
  shortCode: string;
  reportedUrl: string;
  reason: string;
  status: "pending" | "reviewed" | "resolved" | "dismissed";
  createdAt: Date;
}
