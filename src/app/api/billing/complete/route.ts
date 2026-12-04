import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { getDatabase } from "@/lib/db/mongodb";
import { ObjectId } from "mongodb";

function normalizeOrderId(value: string | null): string | null {
  if (!value) return null;
  const cleaned = decodeURIComponent(String(value)).split("?")[0].trim();
  return cleaned || null;
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const payment = searchParams.get("payment");
    const rawOrderId = searchParams.get("order_id");
    const normalizedOrderId = normalizeOrderId(rawOrderId);
    const tracker = searchParams.get("tracker") || searchParams.get("transaction_id");

    if (!payment || !normalizedOrderId) {
      return NextResponse.json({ error: "Missing payment result" }, { status: 400 });
    }

    const db = await getDatabase();
    const paymentEvent = await db.collection("paymentEvents").findOne({
      userId: new ObjectId(session.user.id),
      $or: [
        { orderId: normalizedOrderId },
        ...(tracker ? [{ providerTransactionId: tracker }] : []),
      ],
    });

    if (!paymentEvent) {
      return NextResponse.json({
        ok: true,
        message: payment === "success" ? "Payment confirmed but record not found locally yet." : "Payment cancelled.",
      });
    }

    const now = new Date();
    const currentPeriodStart = new Date();
    const currentPeriodEnd = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

    if (payment === "success") {
      await db.collection("paymentEvents").updateOne(
        { _id: paymentEvent._id },
        { $set: { status: "completed", verifiedAt: now, orderId: normalizedOrderId } }
      );

      await db.collection("users").updateOne(
        { _id: new ObjectId(session.user.id) },
        {
          $set: {
            plan: "pro",
            subscriptionStatus: "active",
            updatedAt: now,
          },
        }
      );

      await db.collection("subscriptions").updateOne(
        { userId: new ObjectId(session.user.id) },
        {
          $set: {
            plan: "pro",
            status: "active",
            paymentProvider: "safepay",
            providerSubscriptionId: paymentEvent.providerTransactionId || tracker || normalizedOrderId,
            currentPeriodStart,
            currentPeriodEnd,
            cancelAtPeriodEnd: false,
            updatedAt: now,
          },
          $setOnInsert: {
            createdAt: now,
          },
        },
        { upsert: true }
      );

      return NextResponse.json({ ok: true, message: "Linkly Pro has been activated successfully." });
    }

    await db.collection("paymentEvents").updateOne(
      { _id: paymentEvent._id },
      { $set: { status: "cancelled", verifiedAt: now, orderId: normalizedOrderId } }
    );

    return NextResponse.json({ ok: true, message: "Payment was cancelled. No charge was made." });
  } catch (error) {
    console.error("Billing completion error:", error);
    return NextResponse.json({ error: "Failed to complete payment state" }, { status: 500 });
  }
}
