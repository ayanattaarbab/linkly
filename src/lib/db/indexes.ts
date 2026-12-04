import { getDatabase } from "./mongodb";

let initialized = false;

export async function ensureIndexes() {
  if (initialized) return;

  try {
    const db = await getDatabase();

    // 1. Users: email is the canonical account identity
    await db.collection("users").createIndex({ email: 1 });

    // 2. Links collection indexes
    const links = db.collection("links");
    await links.createIndex({ shortCode: 1 }, { unique: true });
    await links.createIndex({ userId: 1, createdAt: -1 });
    await links.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }); // TTL for guest or expiring links

    // 3. Click events collection indexes
    const clickEvents = db.collection("clickEvents");
    await clickEvents.createIndex({ linkId: 1, timestamp: -1 });
    await clickEvents.createIndex({ userId: 1, timestamp: -1 });

    // 4. OTP challenges collection indexes
    const otpChallenges = db.collection("otpChallenges");
    await otpChallenges.createIndex({ email: 1 });
    await otpChallenges.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }); // TTL index

    // 5. Subscriptions collection indexes
    const subscriptions = db.collection("subscriptions");
    await subscriptions.createIndex({ userId: 1 }, { unique: true });
    await subscriptions.createIndex({ providerSubscriptionId: 1 });

    // 6. Payment events collection indexes
    const paymentEvents = db.collection("paymentEvents");
    await paymentEvents.createIndex({ providerTransactionId: 1 }, { unique: true, sparse: true });
    await paymentEvents.createIndex({ userId: 1, createdAt: -1 });

    // 7. Abuse reports
    const abuseReports = db.collection("abuseReports");
    await abuseReports.createIndex({ linkId: 1 });

    initialized = true;
    console.log("MongoDB indexes successfully created/verified.");
  } catch (error) {
    console.error("Index creation error (non-fatal if DB not reachable yet):", error);
  }
}
