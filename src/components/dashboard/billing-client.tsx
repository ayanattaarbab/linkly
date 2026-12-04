"use client";

import React, { useState, useEffect } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PlanBadge } from "@/components/ui/plan-badge";
import { toast } from "sonner";
import {
  CreditCard,
  Sparkles,
  Check,
  ExternalLink,
  AlertCircle,
  Clock,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import { PLANS } from "@/config/plans";

interface SubscriptionState {
  label: string;
  color: string;
  text: string;
  visible: boolean;
}

function getSubscriptionStatus(data: any): SubscriptionState {
  if (!data?.subscription) {
    return {
      label: "Free",
      color: "secondary",
      text: "No active subscription",
      visible: false,
    };
  }

  const status = data.subscription.status || "free";
  const endDate = data.subscription.currentPeriodEnd ? new Date(data.subscription.currentPeriodEnd) : null;

  if (status === "active" && endDate) {
    const diffDays = Math.ceil((endDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    if (diffDays <= 7) {
      return {
        label: "Renewal due soon",
        color: "warning",
        text: `Your Pro plan renews in ${diffDays} day${diffDays === 1 ? "" : "s"}.`,
        visible: true,
      };
    }

    return {
      label: "Active",
      color: "success",
      text: `Pro is active and renews on ${endDate.toLocaleDateString()}.`,
      visible: true,
    };
  }

  if (status === "expired") {
    return {
      label: "Expired",
      color: "destructive",
      text: "Your subscription expired and the app has returned to the Free plan.",
      visible: true,
    };
  }

  if (status === "cancelled") {
    return {
      label: "Cancelled",
      color: "secondary",
      text: "Your plan was cancelled and will remain active until the end of the current billing period.",
      visible: true,
    };
  }

  return {
    label: "Free",
    color: "secondary",
    text: "No active subscription",
    visible: false,
  };
}

function normalizeOrderId(value?: string | null) {
  if (!value) return undefined;
  const decoded = decodeURIComponent(value);
  return decoded.split("?")[0].trim() || undefined;
}

function BillingSkeleton() {
  return (
    <div className="space-y-8 animate-pulse">
      <div className="h-8 w-52 rounded-md bg-slate-200/80" />
      <div className="h-5 w-80 rounded-md bg-slate-200/70" />

      <div className="grid gap-6">
        <div className="rounded-2xl border border-border bg-white p-6">
          <div className="flex items-center justify-between gap-4">
            <div className="h-6 w-36 rounded-md bg-slate-200/80" />
            <div className="h-8 w-20 rounded-full bg-slate-200/80" />
          </div>
          <div className="mt-6 space-y-4">
            <div className="h-10 w-52 rounded-md bg-slate-200/80" />
            <div className="h-4 w-64 rounded-md bg-slate-200/70" />
            <div className="h-2.5 w-full rounded-full bg-slate-200/80" />
            <div className="h-2.5 w-full rounded-full bg-slate-200/80" />
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-white p-6">
        <div className="h-6 w-44 rounded-md bg-slate-200/80" />
        <div className="mt-4 space-y-3">
          <div className="h-4 w-full rounded-md bg-slate-200/70" />
          <div className="h-4 w-5/6 rounded-md bg-slate-200/70" />
          <div className="h-4 w-3/4 rounded-md bg-slate-200/70" />
        </div>
      </div>
    </div>
  );
}

export function BillingClient() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [upgrading, setUpgrading] = useState(false);
  const [processingPayment, setProcessingPayment] = useState(false);

  const fetchBilling = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/billing/status");
      const json = await res.json();
      if (res.ok) {
        setData(json);
      }
    } catch {
      toast.error("Failed to load billing status");
    } finally {
      setLoading(false);
    }
  };

  const finalizeCheckout = async (payment: "success" | "cancelled", orderId?: string) => {
    const cleanOrderId = normalizeOrderId(orderId);

    setProcessingPayment(true);
    setLoading(true);

    if (!cleanOrderId) {
      setProcessingPayment(false);
      setLoading(false);
      return;
    }

    try {
      const res = await fetch(`/api/billing/complete?order_id=${encodeURIComponent(cleanOrderId)}&payment=${payment}`, {
        method: "POST",
      });
      const json = await res.json();

      if (res.ok) {
        const nextPlan = payment === "success" ? "pro" : "free";
        setData((prev: any) => ({
          ...prev,
          plan: nextPlan,
          subscription: payment === "success" ? { ...prev?.subscription, status: "active" } : prev?.subscription,
          paymentHistory:
            payment === "success"
              ? [
                  {
                    _id: `local-${Date.now()}`,
                    providerTransactionId: cleanOrderId,
                    amount: PLANS.pro.priceMinorPKR,
                    currency: "PKR",
                    status: "completed",
                    createdAt: new Date().toISOString(),
                  },
                  ...(prev?.paymentHistory || []),
                ]
              : prev?.paymentHistory || [],
        }));

        if (typeof window !== "undefined") {
          window.dispatchEvent(new CustomEvent("linkly:planChanged", {
            detail: { plan: nextPlan },
          }));
        }

        if (payment === "success") {
          toast.success("Payment successful. Linkly Pro is now active.");
        } else {
          toast.warning("Payment cancelled. No charge was made.");
        }

        await fetchBilling();
      } else {
        toast.error(
          payment === "cancelled"
            ? "Payment cancelled. No charge was made."
            : "Payment was not successful. Please try again."
        );
        await fetchBilling();
      }
    } catch {
      toast.error(
        payment === "cancelled"
          ? "Payment cancelled. No charge was made."
          : "Payment was not successful. Please try again."
      );
      await fetchBilling();
    } finally {
      setProcessingPayment(false);
      setLoading(false);
    }
  };

  const handleCheckout = async () => {
    try {
      setUpgrading(true);
      const res = await fetch("/api/billing/checkout", {
        method: "POST",
      });
      const result = await res.json();

      if (!res.ok) {
        toast.error(result.error || "Failed to initiate checkout");
        return;
      }

      if (result.configured && result.checkoutUrl) {
        window.location.href = result.checkoutUrl;
      } else {
        toast.info(
          result.message ||
            "Safepay Pakistan payment credentials are not yet configured in environment variables."
        );
      }
    } catch {
      toast.error("Failed to connect to payment server");
    } finally {
      setUpgrading(false);
    }
  };

  useEffect(() => {
    fetchBilling();

    const params = new URLSearchParams(window.location.search);
    const payment = params.get("payment");
    const rawOrderId = params.get("order_id");
    const orderId = normalizeOrderId(rawOrderId);

    if (payment === "success" || payment === "cancelled") {
      void finalizeCheckout(payment as "success" | "cancelled", orderId || undefined);
      window.history.replaceState({}, "", window.location.pathname);
    }
  }, []);

  const plan = data?.plan || "free";
  const config = data?.config || PLANS.free;
  const isPro = plan === "pro";
  const proPlan = PLANS.pro;
  const subscriptionState = getSubscriptionStatus(data);

  if (loading || processingPayment) {
    return <BillingSkeleton />;
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-black text-ink tracking-tight">
          Subscription &amp; Billing
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Manage your subscription tier, monthly quotas, and payment history.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-lg">Current Subscription</CardTitle>
              <p className="text-xs text-muted-foreground">Active plan details and billing interval</p>
            </div>
            <PlanBadge plan={plan} />
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-baseline gap-2 flex-wrap">
              <span className="font-display text-3xl sm:text-4xl font-black text-ink capitalize">
                {plan} Plan
              </span>
              <span className="text-sm text-muted-foreground font-medium">
                {isPro ? `Rs. ${proPlan.priceMonthlyPKR.toLocaleString()} / month (PKR)` : "Free forever"}
              </span>
            </div>

            {subscriptionState.visible && (
              <div className="rounded-2xl border border-border bg-canvas-subtle p-4">
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <div className="flex items-center gap-2 text-sm">
                    <ShieldCheck className="h-4 w-4 text-emerald-600" />
                    <span className="font-semibold text-ink">Subscription health</span>
                  </div>
                  <Badge variant={subscriptionState.color as any}>{subscriptionState.label}</Badge>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">{subscriptionState.text}</p>
              </div>
            )}

            <div className="space-y-4 pt-2">
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1.5">
                  <span className="text-ink">Active Short Links</span>
                  <span className="text-muted-foreground">
                    {data?.linksCount || 0} / {config.limits?.activeLinks || 50}
                  </span>
                </div>
                <div className="w-full h-2 bg-canvas-subtle rounded-full overflow-hidden border border-border">
                  <div
                    style={{
                      width: `${Math.min(
                        100,
                        ((data?.linksCount || 0) / (config.limits?.activeLinks || 50)) * 100
                      )}%`,
                    }}
                    className="h-full bg-ink rounded-full"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold mb-1.5">
                  <span className="text-ink">Tracked Clicks (This Month)</span>
                  <span className="text-muted-foreground">
                    {data?.clicksThisMonth || 0} / {config.limits?.monthlyClicks?.toLocaleString() || "1,000"}
                  </span>
                </div>
                <div className="w-full h-2 bg-canvas-subtle rounded-full overflow-hidden border border-border">
                  <div
                    style={{
                      width: `${Math.min(
                        100,
                        ((data?.clicksThisMonth || 0) / (config.limits?.monthlyClicks || 1000)) * 100
                      )}%`,
                    }}
                    className="h-full bg-lime-dark rounded-full"
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {!isPro && (
        <Card className="bg-ink text-white border-2 border-lime-brand shadow-xl">
          <CardContent className="p-8 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
            <div className="space-y-4 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-lime-brand/20 text-lime-brand text-xs font-bold">
                <Sparkles className="w-3.5 h-3.5 fill-lime-brand" /> Unlock Superpowers
              </div>
              <h2 className="font-display text-2xl sm:text-4xl font-black text-white">
                Upgrade to Linkly Pro for Rs. {proPlan.priceMonthlyPKR.toLocaleString()} / mo
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-ink-300 pt-2">
                <div className="flex items-center gap-2"><Check className="w-4 h-4 text-lime-brand" /> 2,000 active short links</div>
                <div className="flex items-center gap-2"><Check className="w-4 h-4 text-lime-brand" /> 100,000 monthly clicks</div>
                <div className="flex items-center gap-2"><Check className="w-4 h-4 text-lime-brand" /> 365-day deep audience analytics</div>
                <div className="flex items-center gap-2"><Check className="w-4 h-4 text-lime-brand" /> Bulk CSV short link creation</div>
                <div className="flex items-center gap-2"><Check className="w-4 h-4 text-lime-brand" /> Custom color vector QR codes</div>
              </div>
            </div>

            <Button
              variant="primary"
              size="lg"
              onClick={handleCheckout}
              isLoading={upgrading}
              className="font-black text-ink h-14 px-8 text-base shadow-lg shadow-lime-brand/20 shrink-0"
            >
              Pay with Safepay <ArrowRight className="w-4 h-4 ml-1.5" />
            </Button>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Billing &amp; Payment History</CardTitle>
          <p className="text-xs text-muted-foreground">Historical transaction logs and invoices</p>
        </CardHeader>
        <CardContent>
          {data?.paymentHistory?.length > 0 ? (
            <div className="divide-y divide-border text-sm">
              {data.paymentHistory.map((p: any) => (
                <div key={p._id} className="py-3.5 flex items-center justify-between gap-3 flex-wrap">
                  <div>
                    <div className="font-bold text-ink">
                      Linkly Pro Subscription ({p.currency} {(p.amount / 100).toLocaleString()})
                    </div>
                    <div className="text-xs text-muted-foreground font-mono">
                      Tx: {p.providerTransactionId} &bull; {new Date(p.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                  <Badge variant={p.status === "completed" ? "success" : "secondary"}>
                    {p.status}
                  </Badge>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-10 text-center text-xs text-muted-foreground">
              No previous payments recorded.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
