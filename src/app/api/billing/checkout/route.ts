import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { createSafepayOrder, isSafepayConfigured } from "@/lib/payments/safepay";
import { getUserPlan } from "@/lib/plans/enforcement";
import { PLANS } from "@/config/plans";

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id || !session.user.email) {
      return NextResponse.json({ error: "Unauthorized. Please sign in." }, { status: 401 });
    }

    const currentPlan = await getUserPlan(session.user.id);
    if (currentPlan === "pro") {
      return NextResponse.json(
        { error: "You are already subscribed to the Linkly Pro plan." },
        { status: 400 }
      );
    }

    if (!isSafepayConfigured()) {
      return NextResponse.json(
        {
          configured: false,
          message:
            "Safepay Pakistan payment credentials are not yet configured. To enable live checkouts, add SAFEPAY_API_KEY, SAFEPAY_MERCHANT_SECRET, and SAFEPAY_WEBHOOK_SECRET to your environment variables.",
          plan: PLANS.pro,
        },
        { status: 200 }
      );
    }

    const orderId = `linkly_pro_${session.user.id}_${Date.now()}`;
    const result = await createSafepayOrder({
      userId: session.user.id,
      userEmail: session.user.email,
      orderId,
    });

    return NextResponse.json({
      configured: true,
      checkoutUrl: result.checkoutUrl,
      trackerToken: result.token,
    });
  } catch (error) {
    console.error("Billing checkout error:", error);
    return NextResponse.json(
      { error: (error as Error).message || "Checkout creation failed" },
      { status: 500 }
    );
  }
}
