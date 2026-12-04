import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { getAggregatedAnalytics } from "@/lib/links/analytics";
import { getUserPlan } from "@/lib/plans/enforcement";
import { PLANS } from "@/config/plans";

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const requestedDays = parseInt(searchParams.get("days") || "30", 10);

    const userPlan = await getUserPlan(session.user.id);
    const maxAllowedDays = PLANS[userPlan].limits.analyticsHistoryDays;

    // Enforce retention window by plan
    const actualDays = Math.min(requestedDays, maxAllowedDays);

    const data = await getAggregatedAnalytics({
      userId: session.user.id,
      days: actualDays,
    });

    return NextResponse.json({
      analytics: data,
      plan: userPlan,
      retentionLimitDays: maxAllowedDays,
    });
  } catch (error) {
    console.error("Analytics overview error:", error);
    return NextResponse.json({ error: "Failed to load analytics" }, { status: 500 });
  }
}
