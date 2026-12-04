import { PLANS, PlanTier, PlanConfig } from "@/config/plans";
import { getDatabase } from "@/lib/db/mongodb";
import { ObjectId } from "mongodb";

export interface PlanUsage {
  plan: PlanTier;
  config: PlanConfig;
  linksCount: number;
  clicksThisMonth: number;
  canCreateLink: boolean;
  canUseFeature: (feature: keyof PlanConfig["features"]) => boolean;
  linksRemaining: number;
  clicksRemaining: number;
}

export async function syncUserSubscriptionState(userId: string | ObjectId): Promise<PlanTier> {
  const db = await getDatabase();
  const userObjectId = typeof userId === "string" ? new ObjectId(userId) : userId;

  const user = await db.collection("users").findOne(
    { _id: userObjectId },
    { projection: { plan: 1, subscriptionStatus: 1 } }
  );

  const subscription = await db.collection("subscriptions").findOne(
    { userId: userObjectId },
    { projection: { plan: 1, status: 1, currentPeriodEnd: 1 } }
  );

  const now = new Date();
  const currentPeriodEnd = subscription?.currentPeriodEnd ? new Date(subscription.currentPeriodEnd) : null;
  const isExpired = currentPeriodEnd ? currentPeriodEnd <= now : false;

  if ((user?.plan === "pro" || subscription?.plan === "pro") && (user?.subscriptionStatus === "active" || subscription?.status === "active")) {
    if (isExpired || subscription?.status === "expired" || subscription?.status === "cancelled") {
      await db.collection("users").updateOne(
        { _id: userObjectId },
        { $set: { plan: "free", subscriptionStatus: "expired", updatedAt: now } }
      );

      await db.collection("subscriptions").updateOne(
        { userId: userObjectId },
        { $set: { plan: "free", status: "expired", updatedAt: now } },
        { upsert: true }
      );

      return "free";
    }

    return "pro";
  }

  return "free";
}

export async function getUserPlan(userId?: string | ObjectId | null): Promise<PlanTier> {
  if (!userId) return "free";

  try {
    const db = await getDatabase();
    const userObjectId = typeof userId === "string" ? new ObjectId(userId) : userId;

    const user = await db.collection("users").findOne(
      { _id: userObjectId },
      { projection: { plan: 1, subscriptionStatus: 1 } }
    );

    if (!user) {
      return "free";
    }

    if (user.plan === "pro" && user.subscriptionStatus === "active") {
      return await syncUserSubscriptionState(userObjectId);
    }

    const subscription = await db.collection("subscriptions").findOne(
      { userId: userObjectId },
      { projection: { plan: 1, status: 1, currentPeriodEnd: 1 } }
    );

    if (subscription?.plan === "pro" && subscription?.status === "active") {
      const currentPeriodEnd = subscription.currentPeriodEnd ? new Date(subscription.currentPeriodEnd) : null;
      if (currentPeriodEnd && currentPeriodEnd > new Date()) {
        return "pro";
      }
    }

    return "free";
  } catch {
    return "free";
  }
}

export async function getUserPlanUsage(userId: string | ObjectId): Promise<PlanUsage> {
  const plan = await getUserPlan(userId);
  const config = PLANS[plan];
  const userObjectId = typeof userId === "string" ? new ObjectId(userId) : userId;

  const db = await getDatabase();

  // 1. Count active links
  const linksCount = await db.collection("links").countDocuments({
    userId: userObjectId,
    status: { $ne: "disabled" },
  });

  // 2. Count clicks this month
  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const clicksThisMonth = await db.collection("clickEvents").countDocuments({
    userId: userObjectId,
    timestamp: { $gte: startOfMonth },
  });

  const canCreateLink = linksCount < config.limits.activeLinks;
  const linksRemaining = Math.max(0, config.limits.activeLinks - linksCount);
  const clicksRemaining = Math.max(0, config.limits.monthlyClicks - clicksThisMonth);

  const canUseFeature = (feature: keyof PlanConfig["features"]): boolean => {
    return !!config.features[feature];
  };

  return {
    plan,
    config,
    linksCount,
    clicksThisMonth,
    canCreateLink,
    canUseFeature,
    linksRemaining,
    clicksRemaining,
  };
}

export async function assertCanCreateLink(userId?: string | ObjectId | null): Promise<void> {
  if (!userId) {
    // Guest link creation is allowed subject to rate limit
    return;
  }

  const usage = await getUserPlanUsage(userId);
  if (!usage.canCreateLink) {
    throw new Error(
      `You have reached your limit of ${usage.config.limits.activeLinks} links on the ${usage.config.name} plan. Upgrade to Pro for up to 2,000 links.`
    );
  }
}

export function assertFeatureAllowed(
  plan: PlanTier,
  feature: keyof PlanConfig["features"],
  featureName: string
): void {
  const allowed = PLANS[plan].features[feature];
  if (!allowed) {
    throw new Error(
      `${featureName} is available exclusively on the Linkly Pro plan. Upgrade now to unlock this feature.`
    );
  }
}
