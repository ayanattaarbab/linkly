import { auth } from "@/lib/auth/auth";
import { getDatabase } from "@/lib/db/mongodb";
import { ObjectId } from "mongodb";
import { getUserPlanUsage } from "@/lib/plans/enforcement";
import { getAggregatedAnalytics } from "@/lib/links/analytics";
import { OverviewDashboardClient } from "@/components/dashboard/overview-client";

export default async function OverviewPage() {
  const session = await auth();
  if (!session?.user?.id) return null;

  const userObjectId = new ObjectId(session.user.id);
  const db = await getDatabase();

  // 1. Fetch Plan Usage
  const usage = await getUserPlanUsage(session.user.id);

  // 2. Fetch Links Count and Total Clicks
  const totalLinks = await db.collection("links").countDocuments({ userId: userObjectId });
  const activeLinks = await db.collection("links").countDocuments({
    userId: userObjectId,
    status: "active",
  });

  // 3. Last 7 days clicks
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const clicksLast7Days = await db.collection("clickEvents").countDocuments({
    userId: userObjectId,
    timestamp: { $gte: sevenDaysAgo },
  });

  // 4. Total clicks
  const totalClicksResult = await db.collection("links").aggregate([
    { $match: { userId: userObjectId } },
    { $group: { _id: null, total: { $sum: "$clicks" } } },
  ]).toArray();
  const totalClicks = totalClicksResult[0]?.total || 0;

  // 5. Recent 5 links
  const recentLinksRaw = await db
    .collection("links")
    .find({ userId: userObjectId })
    .sort({ createdAt: -1 })
    .limit(5)
    .toArray();

  const recentLinks = recentLinksRaw.map((l) => ({
    _id: l._id.toString(),
    shortCode: l.shortCode,
    destinationUrl: l.destinationUrl,
    title: l.title || "",
    clicks: l.clicks || 0,
    status: l.status || "active",
    createdAt: l.createdAt.toISOString(),
  }));

  // 6. Top 5 performing links
  const topLinksRaw = await db
    .collection("links")
    .find({ userId: userObjectId, clicks: { $gt: 0 } })
    .sort({ clicks: -1 })
    .limit(5)
    .toArray();

  const topLinks = topLinksRaw.map((l) => ({
    _id: l._id.toString(),
    shortCode: l.shortCode,
    destinationUrl: l.destinationUrl,
    title: l.title || "",
    clicks: l.clicks || 0,
  }));

  // 7. Clicks chart data (last 14 days)
  const analyticsData = await getAggregatedAnalytics({
    userId: session.user.id,
    days: 14,
  });

  return (
    <OverviewDashboardClient
      user={{
        name: session.user.name,
        email: session.user.email,
        plan: usage.plan,
      }}
      metrics={{
        totalLinks,
        activeLinks,
        totalClicks,
        clicksLast7Days,
        linksRemaining: usage.linksRemaining,
        clicksRemaining: usage.clicksRemaining,
        planLimitLinks: usage.config.limits.activeLinks,
      }}
      recentLinks={recentLinks}
      topLinks={topLinks}
      clicksOverTime={analyticsData.clicksOverTime}
    />
  );
}
