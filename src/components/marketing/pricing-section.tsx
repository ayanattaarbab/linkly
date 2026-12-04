"use client";

import React from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PLANS } from "@/config/plans";
import { Check, ArrowRight } from "lucide-react";

export function MarketingPricing() {
  const freePlan = PLANS.free;
  const proPlan = PLANS.pro;

  return (
    <section id="pricing" className="section-gap bg-[#f3f5ee]">
      <div className="page-shell">
        <div className="max-w-2xl">
          <span className="eyebrow">Pricing</span>
          <h2 className="mt-6 text-3xl tracking-[-0.06em] text-ink sm:text-5xl">
            Pick the plan that matches your sharing volume.
          </h2>
        </div>

        <div className="mt-10 grid gap-5 lg:grid-cols-2">
          {/* FREE PLAN CARD */}
          <article className="rounded-[1.75rem] border border-border bg-white p-6 sm:p-8 shadow-[var(--shadow-card)]">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-2xl tracking-[-0.05em] text-ink">Free</h3>
              </div>
              <Badge variant="secondary" className="text-[10px] font-semibold uppercase tracking-[0.08em]">
                Starter
              </Badge>
            </div>

            <p className="mt-4 text-sm text-muted-foreground">{freePlan.tagline}</p>

            <div className="mt-6 flex items-end gap-2">
              <span className="text-4xl tracking-[-0.06em] text-ink">Rs. 0</span>
              <span className="pb-1 text-sm text-muted-foreground">/ month</span>
            </div>

            <div className="mt-6 space-y-3">
              {[
                "Up to 50 active short links",
                "1,000 tracked clicks / month",
                "30 days of analytics history",
                "Basic custom short slugs",
                "Standard QR codes",
              ].map((item) => (
                <div key={item} className="flex items-start gap-3 text-sm text-ink">
                  <Check className="mt-0.5 h-4 w-4 text-ink" />
                  <span>{item}</span>
                </div>
              ))}
            </div>

            <Button asChild variant="outline" className="mt-8 h-12 w-full justify-center text-sm font-semibold">
              <Link href="/register">Get started free</Link>
            </Button>
          </article>

          {/* PRO PLAN CARD (Featured) */}
          <article className="rounded-[1.75rem] border border-[rgba(200,241,105,0.7)] bg-[#141713] p-6 text-white shadow-[0_20px_45px_rgba(20,23,19,0.18)] sm:p-8">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-2xl tracking-[-0.05em] text-white">Pro</h3>
              </div>
              <Badge className="border border-[#d9f58c] bg-[#d9f58c] text-[#141713] text-[10px] font-bold uppercase tracking-[0.08em]">
                Popular
              </Badge>
            </div>

            <p className="mt-4 text-sm text-[#dfe7d5]">{proPlan.tagline}</p>

            <div className="mt-6 flex items-end gap-2">
              <span className="text-4xl tracking-[-0.06em] text-white">Rs. {proPlan.priceMonthlyPKR.toLocaleString()}</span>
              <span className="pb-1 text-sm text-[#dfe7d5]">/ month</span>
            </div>

            <div className="mt-6 space-y-3">
              {[
                "Up to 2,000 active links",
                "100,000 tracked clicks / month",
                "365 days of analytics history",
                "Custom QR styling",
                "Bulk creation and higher-volume usage",
              ].map((item) => (
                <div key={item} className="flex items-start gap-3 text-sm text-white">
                  <Check className="mt-0.5 h-4 w-4 text-[#c8f169]" />
                  <span>{item}</span>
                </div>
              ))}
            </div>

            <Button asChild variant="primary" className="mt-8 h-12 w-full justify-center text-sm font-bold text-ink shadow-[0_10px_28px_rgba(200,241,105,0.2)]">
              <Link href="/login" className="inline-flex items-center gap-2">
                Upgrade to Pro <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </article>
        </div>
      </div>
    </section>
  );
}
