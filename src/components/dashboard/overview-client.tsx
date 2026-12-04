"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CopyButton } from "@/components/ui/copy-button";
import { PlanBadge } from "@/components/ui/plan-badge";
import {
  Link2,
  MousePointerClick,
  TrendingUp,
  Clock,
  Sparkles,
  ArrowRight,
  ExternalLink,
  Plus,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import { formatNumber } from "@/lib/utils";


interface OverviewProps {
  user: {
    name?: string | null;
    email?: string | null;
    plan: string;
  };
  metrics: {
    totalLinks: number;
    activeLinks: number;
    totalClicks: number;
    clicksLast7Days: number;
    linksRemaining: number;
    clicksRemaining: number;
    planLimitLinks: number;
  };
  recentLinks: Array<{
    _id: string;
    shortCode: string;
    destinationUrl: string;
    title: string;
    clicks: number;
    status: string;
    createdAt: string;
  }>;
  topLinks: Array<{
    _id: string;
    shortCode: string;
    destinationUrl: string;
    title: string;
    clicks: number;
  }>;
  clicksOverTime: Array<{ date: string; clicks: number }>;
}

export function OverviewDashboardClient({
  user,
  metrics,
  recentLinks,
  topLinks,
  clicksOverTime,
}: OverviewProps) {
  const router = useRouter();
  const [origin, setOrigin] = useState("https://linkly.sh");


  useEffect(() => {
    setOrigin(typeof window !== "undefined" ? window.location.origin : "https://linkly.sh");
  }, []);

  return (
    <div className="space-y-8 animate-in fade-in duration-200">


      {/* Welcome & Top banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-black text-ink tracking-tight">
            Welcome back, {user.name || user.email?.split("@")[0]}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Here is what happened across your links over the last 14 days.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {user.plan === "free" && (
            <Button
              variant="default"
              size="sm"
              onClick={() => router.push("/app/billing")}
              className="gap-1.5 font-bold rounded-xl"
            >
              <Sparkles className="w-3.5 h-3.5 text-lime-brand fill-lime-brand" /> Upgrade to Pro
            </Button>
          )}
        </div>
      </div>

      {/* 4 Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between text-muted-foreground mb-3">
              <span className="text-xs font-bold uppercase tracking-wider">Active Links</span>
              <Link2 className="w-4 h-4 text-ink" />
            </div>
            <div className="text-3xl font-display font-extrabold text-ink">
              {metrics.activeLinks}
            </div>
            <p className="text-xs text-muted-foreground mt-1 font-medium">
              {metrics.linksRemaining} remaining on {user.plan.toUpperCase()}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between text-muted-foreground mb-3">
              <span className="text-xs font-bold uppercase tracking-wider">Total Clicks</span>
              <MousePointerClick className="w-4 h-4 text-ink" />
            </div>
            <div className="text-3xl font-display font-extrabold text-ink">
              {formatNumber(metrics.totalClicks)}
            </div>
            <p className="text-xs text-emerald-600 font-semibold mt-1 flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5" /> All-time engagement
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between text-muted-foreground mb-3">
              <span className="text-xs font-bold uppercase tracking-wider">Last 7 Days</span>
              <Clock className="w-4 h-4 text-ink" />
            </div>
            <div className="text-3xl font-display font-extrabold text-ink">
              {formatNumber(metrics.clicksLast7Days)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Past 168 hours of traffic
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between text-muted-foreground mb-3">
              <span className="text-xs font-bold uppercase tracking-wider">Current Tier</span>
              <PlanBadge plan={user.plan} />
            </div>
            <div className="text-2xl font-display font-extrabold text-ink capitalize">
              {user.plan} Plan
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              <Link href="/app/billing" className="text-ink font-bold hover:underline">
                Manage billing &rarr;
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Performance Chart */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <div>
            <CardTitle className="text-lg">Click Performance</CardTitle>
            <p className="text-xs text-muted-foreground mt-0.5">
              Daily click trends over the past 14 days
            </p>
          </div>
          <Badge variant="outline" className="text-xs font-semibold">14 Days</Badge>
        </CardHeader>
        <CardContent className="pt-4">
          {clicksOverTime.length > 0 ? (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={clicksOverTime} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="clickGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#C8F169" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#C8F169" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis
                    dataKey="date"
                    stroke="#73796F"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(val) => val.slice(5)}
                  />
                  <YAxis
                    stroke="#73796F"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    allowDecimals={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#141713",
                      borderRadius: "12px",
                      color: "#FFFFFF",
                      border: "none",
                      fontSize: "12px",
                      boxShadow: "0 4px 20px rgba(0,0,0,0.15)",
                    }}
                    labelStyle={{ color: "#C8F169", fontWeight: 700 }}
                  />
                  <Area
                    type="monotone"
                    dataKey="clicks"
                    stroke="#141713"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#clickGradient)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-48 flex flex-col items-center justify-center text-center p-6 bg-canvas rounded-2xl border border-dashed border-border">
              <MousePointerClick className="w-8 h-8 text-muted-foreground/60 mb-2" />
              <p className="text-sm font-semibold text-ink">No click data yet</p>
              <p className="text-xs text-muted-foreground max-w-sm mt-1">
                Share your short links on social media or in newsletters to begin tracking clicks.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Two columns: Recent Links and Top Links */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Recent Links (7 cols) */}
        <div className="lg:col-span-7">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-lg">Recent Links</CardTitle>
                <p className="text-xs text-muted-foreground">Latest short links created</p>
              </div>
              <Button variant="ghost" size="sm" asChild className="text-xs font-bold">
                <Link href="/app/links" className="gap-1">
                  View all <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </Button>
            </CardHeader>
            <CardContent>
              {recentLinks.length > 0 ? (
                <div className="divide-y divide-border">
                  {recentLinks.map((link) => {
                    const fullShortUrl = `${origin}/${link.shortCode}`;
                    return (
                      <div
                        key={link._id}
                        className="py-3.5 flex items-center justify-between gap-4 hover:bg-canvas rounded-xl px-2 transition-colors"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <Link
                              href={`/app/links/${link._id}`}
                              className="font-mono font-bold text-sm text-ink hover:underline truncate"
                            >
                              /{link.shortCode}
                            </Link>
                            {link.title && (
                              <span className="text-xs text-muted-foreground truncate hidden sm:inline">
                                &bull; {link.title}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground truncate mt-0.5" title={link.destinationUrl}>
                            {link.destinationUrl}
                          </p>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                          <div className="text-right">
                            <div className="text-xs font-extrabold text-ink">
                              {link.clicks} clicks
                            </div>
                            <span className="text-[10px] text-muted-foreground uppercase">
                              {link.status}
                            </span>
                          </div>
                          <CopyButton value={fullShortUrl} size="sm" />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="py-12 text-center">
                  <Link2 className="w-8 h-8 text-muted-foreground/60 mx-auto mb-2" />
                  <p className="text-sm font-semibold text-ink">No links created yet</p>
                  <p className="text-xs text-muted-foreground mt-1 mb-4">
                    Create your first short URL using the button below.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Top Performing Links (5 cols) */}
        <div className="lg:col-span-5">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Top Performing</CardTitle>
              <p className="text-xs text-muted-foreground">Most clicked short links</p>
            </CardHeader>
            <CardContent>
              {topLinks.length > 0 ? (
                <div className="space-y-3">
                  {topLinks.map((link, idx) => (
                    <div
                      key={link._id}
                      className="p-3.5 rounded-xl bg-canvas border border-border flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-6 h-6 rounded-lg bg-white border border-border font-bold text-xs flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <div className="min-w-0">
                          <Link
                            href={`/app/links/${link._id}`}
                            className="font-mono font-bold text-xs text-ink hover:underline truncate block"
                          >
                            /{link.shortCode}
                          </Link>
                          <span className="text-[11px] text-muted-foreground truncate block">
                            {link.title || link.destinationUrl}
                          </span>
                        </div>
                      </div>
                      <Badge variant="secondary" className="font-extrabold text-xs shrink-0">
                        {link.clicks} clicks
                      </Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-10 text-center text-xs text-muted-foreground">
                  Links will rank here once they start receiving clicks.
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
