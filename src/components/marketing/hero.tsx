import React from "react";
import Link from "next/link";
import { UrlShortenerCard } from "./url-shortener-card";
import { Button } from "@/components/ui/button";
import { ArrowRight, BarChart3, ShieldCheck } from "lucide-react";

export function MarketingHero() {
  return (
    <section className="relative overflow-hidden border-b border-border/80 bg-[radial-gradient(circle_at_top,_rgba(200,241,105,0.18),_transparent_38%)]">
      <div className="page-shell section-gap">
        <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="max-w-xl">
            <span className="eyebrow">Short links for everyday sharing</span>
            <h1 className="mt-6 text-balance text-4xl font-semibold tracking-[-0.06em] text-ink sm:text-5xl lg:text-[4.3rem]">
              Short links that are easy to share and easy to track.
            </h1>
            <p className="mt-5 max-w-lg text-base text-muted-foreground sm:text-lg">
              Create clean links, manage them in one place, and see what happens
              after each click.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button
                asChild
                variant="primary"
                className="h-12 px-5 text-sm font-bold shadow-[0_10px_24px_rgba(200,241,105,0.25)]"
              >
                <Link
                  href="/register"
                  className="inline-flex items-center gap-2"
                >
                  Create your first link{" "}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                className="h-12 px-5 text-sm font-semibold"
              >
                <Link href="/#features">View features</Link>
              </Button>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-muted-foreground">
              <div className="inline-flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-ink" />
                Real click tracking
              </div>
              <div className="inline-flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-ink" />
                Clean, reliable redirects
              </div>
            </div>
          </div>

          <div className="lg:justify-self-end">
            <UrlShortenerCard />
          </div>
        </div>
      </div>
    </section>
  );
}
