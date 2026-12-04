"use client";

import React, { useState } from "react";
import { Badge } from "@/components/ui/badge";
import {
  Link2,
  MousePointerClick,
  TrendingUp,
  QrCode,
  Globe2,
  ArrowUpRight,
} from "lucide-react";

export function ProductPreview() {
  const [activeTab, setActiveTab] = useState<"overview" | "links" | "analytics">("overview");

  return (
    <section className="section-gap border-y border-border bg-[#f0f2eb]">
      <div className="page-shell">
        <div className="max-w-2xl">
          <span className="eyebrow">Dashboard preview</span>
          <h2 className="mt-6 text-3xl tracking-[-0.06em] text-ink sm:text-5xl">
            Keep your link activity in one place.
          </h2>
        </div>

        <div className="mt-8 inline-flex rounded-full border border-border bg-white p-1 shadow-[var(--shadow-card)]">
          {[
            { id: "overview", label: "Overview" },
            { id: "links", label: "Links" },
            { id: "analytics", label: "Analytics" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as "overview" | "links" | "analytics")}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition-all ${
                activeTab === tab.id ? "bg-ink text-white" : "text-muted-foreground hover:text-ink"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="mt-8 overflow-hidden rounded-[1.75rem] border border-border bg-white shadow-[var(--shadow-soft)]">
          <div className="flex items-center justify-between border-b border-border bg-[#fafaf7] px-4 py-3 sm:px-6">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-[#d96d6d]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#e7b75b]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#78bc6e]" />
            </div>
            <div className="rounded-full border border-border bg-white px-3 py-1 text-[11px] font-medium text-muted-foreground">
              app.linkly.sh/overview
            </div>
            <div className="w-12" />
          </div>

          <div className="p-5 sm:p-8">
            {activeTab === "overview" && (
              <div className="space-y-5">
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="rounded-2xl border border-border bg-[#f8f8f4] p-4">
                    <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.08em] text-muted-foreground">
                      <span>Total links</span>
                      <Link2 className="h-4 w-4 text-ink" />
                    </div>
                    <div className="mt-4 text-3xl tracking-[-0.06em] text-ink">1,482</div>
                    <div className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#3b7a46]">
                      <TrendingUp className="h-3.5 w-3.5" /> +14% this month
                    </div>
                  </div>

                  <div className="rounded-2xl border border-border bg-[#f8f8f4] p-4">
                    <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.08em] text-muted-foreground">
                      <span>Total clicks</span>
                      <MousePointerClick className="h-4 w-4 text-ink" />
                    </div>
                    <div className="mt-4 text-3xl tracking-[-0.06em] text-ink">94,320</div>
                    <div className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#3b7a46]">
                      <TrendingUp className="h-3.5 w-3.5" /> +28% vs last week
                    </div>
                  </div>

                  <div className="rounded-2xl border border-border bg-[#f8f8f4] p-4">
                    <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.08em] text-muted-foreground">
                      <span>Current tier</span>
                      <Badge variant="secondary" className="text-[10px] font-bold">Pro</Badge>
                    </div>
                    <div className="mt-4 text-2xl tracking-[-0.06em] text-ink">Active</div>
                    <div className="mt-2 text-xs text-muted-foreground">94,320 / 100,000 clicks</div>
                  </div>
                </div>

                <div className="rounded-2xl border border-border bg-[#f8f8f4] p-4 sm:p-5">
                  <div className="mb-4 flex items-center justify-between">
                    <div>
                      <h3 className="text-base font-semibold text-ink">Click engagement</h3>
                      <p className="text-xs text-muted-foreground">Last 14 days</p>
                    </div>
                    <Badge variant="secondary" className="text-[10px] font-semibold">Live</Badge>
                  </div>
                  <div className="flex h-36 items-end gap-2 pt-4">
                    {[32, 70, 48, 76, 96, 72, 102, 88, 114, 136, 128, 158, 150, 184].map((value, idx) => (
                      <div key={idx} className="flex flex-1 flex-col items-center gap-2">
                        <div
                          className="w-full rounded-t-[0.7rem] bg-ink"
                          style={{ height: `${(value / 200) * 100}%` }}
                        />
                        <span className="text-[10px] text-muted-foreground">{idx + 1}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === "links" && (
              <div className="overflow-hidden rounded-2xl border border-border">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#f8f8f4] text-[11px] uppercase tracking-[0.08em] text-muted-foreground">
                    <tr>
                      <th className="px-4 py-3">Short link</th>
                      <th className="hidden px-4 py-3 sm:table-cell">Destination</th>
                      <th className="px-4 py-3 text-right">Clicks</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border bg-white">
                    {[
                      { code: "spring-launch", url: "https://myproduct.com/campaigns/spring-2025", clicks: 28410 },
                      { code: "podcast-ep42", url: "https://spotify.com/episode/9283748234", clicks: 14200 },
                      { code: "ios-beta", url: "https://testflight.apple.com/join/9a8sdf8", clicks: 8490 },
                    ].map((row) => (
                      <tr key={row.code} className="hover:bg-[#fafaf7]">
                        <td className="px-4 py-3 font-mono text-[12px] font-bold text-ink">linkly.sh/{row.code}</td>
                        <td className="hidden truncate px-4 py-3 text-xs text-muted-foreground sm:table-cell">{row.url}</td>
                        <td className="px-4 py-3 text-right text-sm font-semibold text-ink">{row.clicks.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === "analytics" && (
              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-2xl border border-border bg-[#f8f8f4] p-4">
                  <div className="mb-3 flex items-center gap-2 text-[11px] uppercase tracking-[0.08em] text-muted-foreground">
                    <Globe2 className="h-4 w-4 text-ink" /> Top countries
                  </div>
                  <div className="space-y-3 text-sm">
                    {[
                      ["United States", "42%"],
                      ["Pakistan", "28%"],
                      ["United Kingdom", "18%"],
                      ["Other", "12%"],
                    ].map(([label, value]) => (
                      <div key={label} className="flex items-center justify-between border-b border-border/70 pb-2 last:border-0 last:pb-0">
                        <span className="text-ink">{label}</span>
                        <span className="font-semibold text-ink">{value}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-border bg-[#f8f8f4] p-4">
                  <div className="mb-3 flex items-center gap-2 text-[11px] uppercase tracking-[0.08em] text-muted-foreground">
                    <QrCode className="h-4 w-4 text-ink" /> Top sources
                  </div>
                  <div className="space-y-3 text-sm">
                    {[
                      ["Twitter", "44%"],
                      ["LinkedIn", "26%"],
                      ["YouTube", "18%"],
                      ["Direct", "12%"],
                    ].map(([label, value]) => (
                      <div key={label} className="flex items-center justify-between border-b border-border/70 pb-2 last:border-0 last:pb-0">
                        <span className="text-ink">{label}</span>
                        <span className="font-semibold text-ink">{value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
        <div className="mt-6 flex items-center justify-end text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            See all activity <ArrowUpRight className="h-4 w-4" />
          </span>
        </div>
      </div>
    </section>
  );
}
