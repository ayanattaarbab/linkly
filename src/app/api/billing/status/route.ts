import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { getUserPlanUsage } from "@/lib/plans/enforcement";
import { getDatabase } from "@/lib/db/mongodb";
import { ObjectId } from "mongodb";

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const usage = await getUserPlanUsage(session.user.id);
    const db = await getDatabase();

    const subscription = await db.collection("subscriptions").findOne({
      userId: new ObjectId(session.user.id),
    });

    const paymentHistory = await db
      .collection("paymentEvents")
      .find({ userId: new ObjectId(session.user.id) })
      .sort({ createdAt: -1 })
      .limit(10)
      .toArray();

    return NextResponse.json({
      plan: usage.plan,
      config: usage.config,
      linksCount: usage.linksCount,
      clicksThisMonth: usage.clicksThisMonth,
      linksRemaining: usage.linksRemaining,
      clicksRemaining: usage.clicksRemaining,
      subscription,
      paymentHistory,
    });
  } catch (error) {
    console.error("Billing status error:", error);
    return NextResponse.json({ error: "Failed to load billing status" }, { status: 500 });
  }
}
