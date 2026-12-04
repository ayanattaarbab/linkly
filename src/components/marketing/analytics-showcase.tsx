import React from "react";
import { Badge } from "@/components/ui/badge";
import { BarChart3, Globe, Smartphone, Laptop, Compass, Check } from "lucide-react";

export function AnalyticsShowcase() {
  return (
    <section id="analytics" className="py-24 bg-canvas">
      <div className="container max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Text */}
          <div className="lg:col-span-5 space-y-6">
            <Badge variant="secondary" className="uppercase tracking-wider text-[11px]">
              Click Analytics
            </Badge>
            <h2 className="font-display text-3xl sm:text-5xl font-black text-ink tracking-tight leading-tight">
              See where every click came from.
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed">
              Understand which links are working, where your traffic is coming from, and what devices or channels are driving the most engagement.
            </p>

            <div className="space-y-3.5 pt-2">
              {[
                "Top countries and traffic sources",
                "Device and browser breakdowns",
                "Referrer analysis from social, search, and direct traffic",
                "Bot filtering to keep your metrics cleaner",
                "Daily trend tracking with longer retention on Pro",
              ].map((feat) => (
                <div key={feat} className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded-full bg-lime-brand/50 flex items-center justify-center shrink-0">
                    <Check className="w-3 h-3 text-ink stroke-[3]" />
                  </div>
                  <span className="text-sm font-semibold text-ink">{feat}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right Visual Card */}
          <div className="lg:col-span-7 bg-white rounded-3xl border border-border p-6 sm:p-8 shadow-xl">
            <div className="flex items-center justify-between border-b border-border pb-4 mb-6">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-lime-brand flex items-center justify-center text-ink font-bold">
                  <BarChart3 className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-display font-bold text-ink text-sm">Campaign Performance</h4>
                  <p className="text-xs text-muted-foreground">Updated in real time</p>
                </div>
              </div>
              <Badge variant="outline" className="text-xs">Live Feed</Badge>
            </div>

            {/* Geographies & Devices */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-canvas border border-border">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">
                  <Globe className="w-3.5 h-3.5 text-ink" /> Top Locations
                </div>
                <div className="space-y-2">
                  {[
                    { name: "United States", pct: 44 },
                    { name: "Pakistan", pct: 28 },
                    { name: "United Kingdom", pct: 18 },
                    { name: "Other Countries", pct: 10 },
                  ].map((geo) => (
                    <div key={geo.name}>
                      <div className="flex justify-between text-xs font-semibold mb-1">
                        <span>{geo.name}</span>
                        <span>{geo.pct}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-border rounded-full overflow-hidden">
                        <div
                          style={{ width: `${geo.pct}%` }}
                          className="h-full bg-ink rounded-full"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-canvas border border-border">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">
                  <Smartphone className="w-3.5 h-3.5 text-ink" /> Device Mix
                </div>
                <div className="space-y-2">
                  {[
                    { name: "Mobile", pct: 68 },
                    { name: "Desktop", pct: 26 },
                    { name: "Tablet", pct: 6 },
                  ].map((dev) => (
                    <div key={dev.name}>
                      <div className="flex justify-between text-xs font-semibold mb-1">
                        <span>{dev.name}</span>
                        <span>{dev.pct}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-border rounded-full overflow-hidden">
                        <div
                          style={{ width: `${dev.pct}%` }}
                          className="h-full bg-lime-dark rounded-full"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
