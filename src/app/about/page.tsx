import { MarketingNavbar } from "@/components/marketing/navbar";
import { MarketingFooter } from "@/components/marketing/footer";
import { LinklyLogo } from "@/components/brand/logo";

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-canvas">
      <MarketingNavbar />
      <main className="flex-1 py-16">
        <div className="container max-w-3xl mx-auto px-4 sm:px-6 space-y-8 bg-white p-8 sm:p-12 rounded-3xl border border-border shadow-sm">
          <LinklyLogo size="lg" />
          <h1 className="font-display text-3xl sm:text-5xl font-black text-ink tracking-tight">
            Make Every Link Count.
          </h1>
          <div className="space-y-4 text-sm sm:text-base text-muted-foreground leading-relaxed">
            <p>
              Linkly was founded on a simple realization: in a modern digital economy, links are not mere technical pointers. They are customer touchpoints, brand ambassadors, and vital connection channels.
            </p>
            <p>
              Legacy shorteners are cluttered, slow, and visually outdated. We built Linkly with uncompromising standards — elegant design, sub-millisecond edge redirects, privacy-conscious click analytics, and custom QR codes.
            </p>
            <p>
              Headquartered for modern SaaS creators and scaled for international traffic, Linkly makes URL shortening effortless, beautiful, and measurable.
            </p>
          </div>
        </div>
      </main>
      <MarketingFooter />
    </div>
  );
}
