import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

export function CtaBanner() {
  return (
    <section className="section-gap bg-[#141713]">
      <div className="page-shell">
        <div className="rounded-[2rem] border border-white/10 bg-[#1d211d] p-6 text-white shadow-[0_18px_50px_rgba(20,23,19,0.25)] sm:p-10 lg:p-14">
          <div className="grid items-center gap-8 lg:grid-cols-[1.15fr_0.85fr]">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.12em] text-[#dfe7d5]">
                Start using Linkly
              </p>
              <h2 className="mt-3 text-3xl tracking-[-0.06em] text-white sm:text-5xl">
                Make every link easier to trust, share, and measure.
              </h2>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
              <Button
                asChild
                variant="primary"
                className="h-12 justify-center px-5 text-sm font-bold text-ink shadow-[0_10px_28px_rgba(200,241,105,0.22)]"
              >
                <Link
                  href="/register"
                  className="inline-flex items-center gap-2"
                >
                  Create account <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                className="h-12 justify-center border-white/15 bg-transparent px-5 text-sm font-semibold text-white hover:bg-white/5"
              >
                <Link href="/#features">See features</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
