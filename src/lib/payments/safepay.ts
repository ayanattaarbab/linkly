import crypto from "crypto";
import Safepay from "@sfpy/node-core";
import { getDatabase } from "@/lib/db/mongodb";
import { ObjectId } from "mongodb";
import { PLANS } from "@/config/plans";

export interface SafepayConfig {
  env: "sandbox" | "production";
  baseUrl: string;
  apiKey?: string;
  merchantSecret?: string;
  clientId?: string;
  webhookSecret?: string;
}

export function getSafepayConfig(): SafepayConfig {
  const env = (process.env.SAFEPAY_ENV as "sandbox" | "production") || "sandbox";
  const defaultBaseUrl =
    env === "production"
      ? "https://api.getsafepay.com"
      : "https://sandbox.api.getsafepay.com";

  return {
    env,
    baseUrl: process.env.SAFEPAY_BASE_URL || defaultBaseUrl,
    apiKey: process.env.SAFEPAY_API_KEY,
    merchantSecret: process.env.SAFEPAY_MERCHANT_SECRET,
    clientId: process.env.SAFEPAY_CLIENT_ID,
    webhookSecret: process.env.SAFEPAY_WEBHOOK_SECRET,
  };
}

export function isSafepayConfigured(): boolean {
  const config = getSafepayConfig();
  return Boolean(config.apiKey && config.merchantSecret);
}

export interface CreateTrackerResult {
  token: string;
  checkoutUrl: string;
  trackerId: string;
}

function buildSafepayClient() {
  const config = getSafepayConfig();
  if (!config.merchantSecret) {
    return null;
  }

  return new Safepay(config.merchantSecret, {
    authType: "secret",
    host: config.baseUrl,
  });
}

/**
 * Creates a Safepay payment session and hosted checkout URL using the official SDK flow.
 */
export async function createSafepayOrder({
  userId,
  userEmail,
  orderId,
}: {
  userId: string;
  userEmail: string;
  orderId: string;
}): Promise<CreateTrackerResult> {
  const config = getSafepayConfig();
  const proPlan = PLANS.pro;

  if (!isSafepayConfigured()) {
    throw new Error(
      "Safepay payment gateway credentials are not yet configured. Please add SAFEPAY_API_KEY and SAFEPAY_MERCHANT_SECRET in your environment variables."
    );
  }

  const safepay = buildSafepayClient();
  if (!safepay) {
    throw new Error("Safepay client could not be initialized.");
  }

  const sessionResponse = await safepay.payments.session.setup({
    merchant_api_key: config.apiKey!,
    intent: "CYBERSOURCE",
    mode: "payment",
    currency: "PKR",
    amount: proPlan.priceMinorPKR,
    metadata: {
      order_id: orderId,
    },
  });

  const trackerToken =
    sessionResponse?.data?.tracker?.token ||
    sessionResponse?.tracker?.token ||
    sessionResponse?.data?.token ||
    sessionResponse?.token;

  if (!trackerToken || typeof trackerToken !== "string") {
    throw new Error("Safepay did not return a valid tracker token.");
  }

  const authResponse = await safepay.client.passport.create();
  const authToken = authResponse?.data || authResponse?.token || authResponse;

  if (!authToken || typeof authToken !== "string") {
    throw new Error("Safepay did not return a valid client auth token.");
  }

  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    "http://localhost:3000";

  const successUrl = new URL("/app/billing", siteUrl);
  successUrl.searchParams.set("payment", "success");
  successUrl.searchParams.set("order_id", orderId);

  const cancelUrlObj = new URL("/app/billing", siteUrl);
  cancelUrlObj.searchParams.set("payment", "cancelled");
  cancelUrlObj.searchParams.set("order_id", orderId);

  const redirectUrl = successUrl.toString();
  const cancelUrl = cancelUrlObj.toString();

  const checkoutResult = safepay.checkout.createCheckoutUrl({
    tracker: trackerToken,
    tbt: authToken,
    env: config.env,
    source: "hosted",
    redirect_url: redirectUrl,
    cancel_url: cancelUrl,
  });

  const checkoutUrl = checkoutResult;

  if (typeof checkoutUrl !== "string" || !checkoutUrl) {
    throw new Error("Safepay was unable to generate a valid checkout URL.");
  }

  const db = await getDatabase();
  await db.collection("paymentEvents").insertOne({
    userId: new ObjectId(userId),
    providerTransactionId: trackerToken,
    orderId,
    amount: proPlan.priceMinorPKR,
    currency: "PKR",
    status: "pending",
    userEmail,
    createdAt: new Date(),
  });

  return {
    token: trackerToken,
    trackerId: trackerToken,
    checkoutUrl,
  };
}

/**
 * Verifies the incoming Safepay Webhook signature using HMAC-SHA256
 */
export function verifySafepayWebhookSignature(
  rawBody: string,
  signatureHeader?: string | null
): boolean {
  const config = getSafepayConfig();
  if (!config.webhookSecret || !signatureHeader) return false;

  try {
    const computedSignature = crypto
      .createHmac("sha256", config.webhookSecret)
      .update(rawBody)
      .digest("hex");

    return crypto.timingSafeEqual(
      Buffer.from(computedSignature),
      Buffer.from(signatureHeader)
    );
  } catch {
    return false;
  }
}

/**
 * Idempotently handles successful payment confirmation and upgrades user to Pro
 */
export async function activateProSubscription({
  userId,
  providerTransactionId,
  amount,
}: {
  userId: string | ObjectId;
  providerTransactionId: string;
  amount: number;
}): Promise<boolean> {
  const db = await getDatabase();
  const userObjectId = typeof userId === "string" ? new ObjectId(userId) : userId;

  const existingEvent = await db.collection("paymentEvents").findOne({
    providerTransactionId,
    status: "completed",
  });

  if (existingEvent) {
    return true;
  }

  const now = new Date();
  const periodEnd = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

  await db.collection("subscriptions").updateOne(
    { userId: userObjectId },
    {
      $set: {
        plan: "pro",
        status: "active",
        paymentProvider: "safepay",
        providerSubscriptionId: providerTransactionId,
        currentPeriodStart: now,
        currentPeriodEnd: periodEnd,
        updatedAt: now,
      },
      $setOnInsert: {
        createdAt: now,
      },
    },
    { upsert: true }
  );

  await db.collection("users").updateOne(
    { _id: userObjectId },
    {
      $set: {
        plan: "pro",
        subscriptionStatus: "active",
        updatedAt: now,
      },
    }
  );

  await db.collection("paymentEvents").updateOne(
    { providerTransactionId },
    {
      $set: {
        status: "completed",
        verifiedAt: now,
        amount,
      },
    },
    { upsert: true }
  );

  return true;
}
