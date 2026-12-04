import { MarketingNavbar } from "@/components/marketing/navbar";
import { MarketingFooter } from "@/components/marketing/footer";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-canvas">
      <MarketingNavbar />
      <main className="flex-1 py-16">
        <div className="container max-w-3xl mx-auto px-4 sm:px-6 space-y-8 bg-white p-8 sm:p-12 rounded-3xl border border-border shadow-sm">
          <h1 className="font-display text-3xl sm:text-4xl font-black text-ink tracking-tight">
            Privacy Policy
          </h1>
          <p className="text-xs text-muted-foreground font-mono">Last updated: October 2025</p>

          <div className="space-y-6 text-sm text-muted-foreground leading-relaxed">
            <section className="space-y-2">
              <h2 className="font-display font-bold text-lg text-ink">1. Overview</h2>
              <p>
                Linkly (&quot;we&quot;, &quot;us&quot;) is committed to building a privacy-conscious URL shortening and link management platform. This Privacy Policy details how we handle user data and click analytics.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-display font-bold text-lg text-ink">2. Anonymous Click Analytics</h2>
              <p>
                Unlike legacy tracking platforms, Linkly prioritizes visitor privacy. We do not store raw IP addresses in plain text. Any analytical data captured during short link redirection (such as country code, referring website, browser family, and device category) is aggregated and pseudonymized. We do not use intrusive cross-site fingerprinting.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-display font-bold text-lg text-ink">3. Account Information</h2>
              <p>
                When creating an account, we collect your email address and a securely hashed password for authentication and account notifications. If you log in via Google or GitHub OAuth, we store your email and verified identity.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-display font-bold text-lg text-ink">4. Payment Processing</h2>
              <p>
                Payments in Pakistani Rupees (PKR) are processed securely through Safepay. We do not process, store, or hold payment card credentials on our servers.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-display font-bold text-lg text-ink">5. Account Deletion &amp; Data Rights</h2>
              <p>
                You may permanently delete your account at any time through Account Settings. Deletion cascades across all active short links and associated click history immediately.
              </p>
            </section>
          </div>
        </div>
      </main>
      <MarketingFooter />
    </div>
  );
}
