import { MarketingNavbar } from "@/components/marketing/navbar";
import { MarketingFooter } from "@/components/marketing/footer";

export default function TermsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-canvas">
      <MarketingNavbar />
      <main className="flex-1 py-16">
        <div className="container max-w-3xl mx-auto px-4 sm:px-6 space-y-8 bg-white p-8 sm:p-12 rounded-3xl border border-border shadow-sm">
          <h1 className="font-display text-3xl sm:text-4xl font-black text-ink tracking-tight">
            Terms of Service
          </h1>
          <p className="text-xs text-muted-foreground font-mono">Effective: October 2025</p>

          <div className="space-y-6 text-sm text-muted-foreground leading-relaxed">
            <section className="space-y-2">
              <h2 className="font-display font-bold text-lg text-ink">1. Acceptance of Terms</h2>
              <p>
                By accessing or using Linkly, you agree to comply with and be bound by these Terms of Service. If you do not agree, do not use the service.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-display font-bold text-lg text-ink">2. Acceptable Use</h2>
              <p>
                Linkly may not be used to distribute malware, phishing links, spam, illicit content, or execute distributed denial of service attacks. Any abusive short links will be terminated immediately upon discovery or report.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-display font-bold text-lg text-ink">3. Subscription &amp; Billing</h2>
              <p>
                Linkly offers Free and Pro subscriptions. Pro features and limits are billed monthly in PKR via Safepay. Subscriptions remain active until cancelled.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-display font-bold text-lg text-ink">4. Limitation of Liability</h2>
              <p>
                Linkly is provided &quot;as is&quot; without warranties of any kind. We strive for 99.99% uptime but are not liable for incidental downtime or destination site availability.
              </p>
            </section>
          </div>
        </div>
      </main>
      <MarketingFooter />
    </div>
  );
}
