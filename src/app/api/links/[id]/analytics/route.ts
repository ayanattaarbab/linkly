import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { getLinkById } from "@/lib/links/service";
import { getAggregatedAnalytics } from "@/lib/links/analytics";
import { getUserPlan } from "@/lib/plans/enforcement";
import { PLANS } from "@/config/plans";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const link = await getLinkById(id, session.user.id);
    if (!link) {
      return NextResponse.json({ error: "Link not found" }, { status: 404 });
    }

    const { searchParams } = new URL(req.url);
    const requestedDays = parseInt(searchParams.get("days") || "30", 10);

    const userPlan = await getUserPlan(session.user.id);
    const maxAllowedDays = PLANS[userPlan].limits.analyticsHistoryDays;
    const actualDays = Math.min(requestedDays, maxAllowedDays);

    const data = await getAggregatedAnalytics({
      linkId: link._id,
      days: actualDays,
    });

    return NextResponse.json({
      link,
      analytics: data,
      plan: userPlan,
      retentionLimitDays: maxAllowedDays,
    });
  } catch (error) {
    console.error("Link analytics error:", error);
    return NextResponse.json({ error: "Failed to load link analytics" }, { status: 500 });
  }
}
