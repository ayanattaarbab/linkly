import { NextRequest, NextResponse } from "next/server";
import {
  verifySafepayWebhookSignature,
  activateProSubscription,
} from "@/lib/payments/safepay";
import { getDatabase } from "@/lib/db/mongodb";

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get("x-sfpy-signature");

    // Verify webhook authenticity
    const isValid = verifySafepayWebhookSignature(rawBody, signature);
    if (!isValid && process.env.NODE_ENV === "production") {
      return NextResponse.json({ error: "Invalid webhook signature" }, { status: 401 });
    }

    let payload: Record<string, any>;
    try {
      payload = rawBody ? JSON.parse(rawBody) : {};
    } catch (error) {
      console.error("Invalid Safepay webhook payload:", rawBody);
      return NextResponse.json({ error: "Invalid webhook payload" }, { status: 400 });
    }

    const eventType = payload.event || payload.type;
    const trackerData = payload.data;

    const db = await getDatabase();

    // Check event type from Safepay (e.g. payment:created, tracker:completed)
    if (eventType === "payment:created" || trackerData?.state === "PAID" || trackerData?.status === "completed") {
      const trackerToken = trackerData?.token || trackerData?.tracker?.token;
      const amount = trackerData?.amount || 350000;

      // Find the associated payment event
      const pendingPayment = await db.collection("paymentEvents").findOne({
        providerTransactionId: trackerToken,
      });

      if (pendingPayment && pendingPayment.userId) {
        await activateProSubscription({
          userId: pendingPayment.userId,
          providerTransactionId: trackerToken,
          amount,
        });
      }
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Safepay webhook error:", error);
    return NextResponse.json({ error: "Webhook handling failed" }, { status: 500 });
  }
}
