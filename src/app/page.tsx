import { MarketingNavbar } from "@/components/marketing/navbar";
import { MarketingHero } from "@/components/marketing/hero";
import { ProductPreview } from "@/components/marketing/product-preview";
import { MarketingFeatures } from "@/components/marketing/features";
import { HowItWorks } from "@/components/marketing/how-it-works";
import { AnalyticsShowcase } from "@/components/marketing/analytics-showcase";
import { MarketingPricing } from "@/components/marketing/pricing-section";
import { MarketingFaq } from "@/components/marketing/faq";
import { CtaBanner } from "@/components/marketing/cta-banner";
import { MarketingFooter } from "@/components/marketing/footer";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-canvas selection:bg-lime-brand selection:text-ink">
      <MarketingNavbar />
      <main className="flex-1">
        <MarketingHero />
        <ProductPreview />
        <MarketingFeatures />
        <HowItWorks />
        <AnalyticsShowcase />
        <MarketingPricing />
        <MarketingFaq />
        <CtaBanner />
      </main>
      <MarketingFooter />
    </div>
  );
}
