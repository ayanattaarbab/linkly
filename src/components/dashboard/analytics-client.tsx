"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import {
  BarChart3,
  Globe,
  Smartphone,
  Laptop,
  Compass,
  Calendar,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatNumber } from "@/lib/utils";

function AnalyticsSkeleton() {
  return (
    <div className="space-y-8 animate-pulse">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="h-8 w-56 rounded-md bg-slate-200/80" />
          <div className="mt-2 h-4 w-80 rounded-md bg-slate-200/70" />
        </div>
        <div className="h-10 w-52 rounded-xl bg-slate-200/80" />
      </div>

      <div className="h-20 w-full rounded-2xl bg-slate-200/80" />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-border bg-white p-6">
          <div className="h-5 w-40 rounded-md bg-slate-200/80" />
          <div className="mt-6 h-12 w-32 rounded-md bg-slate-200/80" />
        </div>
        <div className="rounded-2xl border border-border bg-white p-6">
          <div className="h-5 w-40 rounded-md bg-slate-200/80" />
          <div className="mt-6 h-12 w-32 rounded-md bg-slate-200/80" />
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-white p-6">
        <div className="h-6 w-56 rounded-md bg-slate-200/80" />
        <div className="mt-6 h-72 w-full rounded-2xl bg-slate-200/80" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-border bg-white p-6">
          <div className="h-5 w-36 rounded-md bg-slate-200/80" />
          <div className="mt-4 space-y-3">
            <div className="h-4 w-full rounded-md bg-slate-200/70" />
            <div className="h-4 w-5/6 rounded-md bg-slate-200/70" />
            <div className="h-4 w-3/4 rounded-md bg-slate-200/70" />
          </div>
        </div>
        <div className="rounded-2xl border border-border bg-white p-6">
          <div className="h-5 w-36 rounded-md bg-slate-200/80" />
          <div className="mt-4 space-y-3">
            <div className="h-4 w-full rounded-md bg-slate-200/70" />
            <div className="h-4 w-5/6 rounded-md bg-slate-200/70" />
            <div className="h-4 w-3/4 rounded-md bg-slate-200/70" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function AnalyticsDashboardClient() {
  const [days, setDays] = useState(30);
  const [data, setData] = useState<any>(null);
  const router = useRouter();
  const [loading, setLoading] = useState(true);

  const fetchAnalytics = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/analytics/overview?days=${days}`);
      const json = await res.json();
      if (res.ok) {
        setData(json);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [days]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  const analytics = data?.analytics;
  const plan = data?.plan || "free";
  const retentionLimit = data?.retentionLimitDays || 30;

  if (loading && !data) {
    return <AnalyticsSkeleton />;
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* Header & Date Range Selectors */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-black text-ink tracking-tight">
            Analytics Overview
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Aggregated traffic and audience insights across all your active short links.
          </p>
        </div>

        {/* Date Filter Pills */}
        <div className="flex items-center gap-1.5 bg-canvas-subtle p-1 rounded-xl border border-border">
          {[
            { label: "7D", val: 7 },
            { label: "30D", val: 30 },
            { label: "90D", val: 90 },
            { label: "365D", val: 365 },
          ].map((item) => {
            const isProFeature = item.val > 30 && plan === "free";
            return (
              <button
                key={item.label}
                disabled={isProFeature}
                onClick={() => setDays(item.val)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  days === item.val
                    ? "bg-white text-ink shadow-sm"
                    : isProFeature
                    ? "text-muted-foreground/40 cursor-not-allowed"
                    : "text-muted-foreground hover:text-ink"
                }`}
                title={isProFeature ? "Pro subscription required for 90+ days retention" : undefined}
              >
                {item.label} {isProFeature ? "(Pro)" : ""}
              </button>
            );
          })}
        </div>
      </div>

      {/* Plan Retention Note */}
      {plan === "free" && (
        <div className="p-4 rounded-2xl bg-canvas border border-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-ink">
            <Calendar className="w-4 h-4 text-ink shrink-0" />
            <span>
              Free accounts store <strong>30 days</strong> of analytics history. Upgrade to Pro for <strong>365 days</strong> of extended trends and CSV exports.
            </span>
          </div>
          <Button variant="default" size="sm" onClick={() => router.push("/app/billing")} className="gap-1.5 text-xs font-bold shrink-0">
            <Sparkles className="w-3.5 h-3.5 text-lime-brand fill-lime-brand" /> Upgrade
          </Button>
        </div>
      )}

      {/* Total Clicks Banner Card */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between text-muted-foreground mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Total Filtered Clicks</span>
            <BarChart3 className="w-4 h-4 text-ink" />
          </div>
          <div className="text-4xl font-display font-extrabold text-ink">
            {loading ? "..." : formatNumber(analytics?.totalClicks || 0)}
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Recorded human clicks in the past {days} days (automated bot requests excluded)
          </p>
        </CardContent>
      </Card>

      {/* Main Clicks Over Time Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Clicks Trend Over Time</CardTitle>
        </CardHeader>
        <CardContent>
          {!loading && analytics?.clicksOverTime?.length > 0 ? (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={analytics.clicksOverTime} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#C8F169" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#C8F169" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="date" stroke="#73796F" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="#73796F" fontSize={11} tickLine={false} axisLine={false} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#141713",
                      borderRadius: "12px",
                      color: "#FFFFFF",
                      border: "none",
                      fontSize: "12px",
                    }}
                    labelStyle={{ color: "#C8F169", fontWeight: 700 }}
                  />
                  <Area
                    type="monotone"
                    dataKey="clicks"
                    stroke="#141713"
                    strokeWidth={2.5}
                    fill="url(#areaGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="py-16 text-center text-xs text-muted-foreground">
              {loading ? "Loading analytics..." : "No click activity recorded in this date range."}
            </div>
          )}
        </CardContent>
      </Card>

      {/* 4 Analytics Breakdowns */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Countries */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Globe className="w-4 h-4 text-ink" /> Top Countries
            </CardTitle>
          </CardHeader>
          <CardContent>
            {analytics?.topCountries?.length > 0 ? (
              <div className="space-y-3">
                {analytics.topCountries.map((c: any) => (
                  <div key={c.country} className="flex items-center justify-between text-xs py-1.5 border-b border-border">
                    <span className="font-semibold text-ink">{c.country}</span>
                    <span className="font-bold text-ink">{c.clicks} clicks</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">No geographic data collected yet.</p>
            )}
          </CardContent>
        </Card>

        {/* Referrers */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Compass className="w-4 h-4 text-ink" /> Referrer Sources
            </CardTitle>
          </CardHeader>
          <CardContent>
            {analytics?.referrers?.length > 0 ? (
              <div className="space-y-3">
                {analytics.referrers.map((r: any) => (
                  <div key={r.referrer} className="flex items-center justify-between text-xs py-1.5 border-b border-border">
                    <span className="font-semibold text-ink">{r.referrer}</span>
                    <span className="font-bold text-ink">{r.clicks} clicks</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">No referral sources logged yet.</p>
            )}
          </CardContent>
        </Card>

        {/* Devices */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-ink" /> Device Categories
            </CardTitle>
          </CardHeader>
          <CardContent>
            {analytics?.devices?.length > 0 ? (
              <div className="space-y-3">
                {analytics.devices.map((d: any) => (
                  <div key={d.device} className="flex items-center justify-between text-xs py-1.5 border-b border-border">
                    <span className="font-semibold text-ink capitalize">{d.device}</span>
                    <span className="font-bold text-ink">{d.clicks} clicks</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">No device data logged yet.</p>
            )}
          </CardContent>
        </Card>

        {/* Browsers */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Laptop className="w-4 h-4 text-ink" /> Browser Families
            </CardTitle>
          </CardHeader>
          <CardContent>
            {analytics?.browsers?.length > 0 ? (
              <div className="space-y-3">
                {analytics.browsers.map((b: any) => (
                  <div key={b.browser} className="flex items-center justify-between text-xs py-1.5 border-b border-border">
                    <span className="font-semibold text-ink">{b.browser}</span>
                    <span className="font-bold text-ink">{b.clicks} clicks</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">No browser data logged yet.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
