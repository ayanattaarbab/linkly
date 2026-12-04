import { MarketingNavbar } from "@/components/marketing/navbar";
import { MarketingFooter } from "@/components/marketing/footer";

export default function AcceptableUsePage() {
  return (
    <div className="min-h-screen flex flex-col bg-canvas">
      <MarketingNavbar />
      <main className="flex-1 py-16">
        <div className="container max-w-3xl mx-auto px-4 sm:px-6 space-y-8 bg-white p-8 sm:p-12 rounded-3xl border border-border shadow-sm">
          <h1 className="font-display text-3xl sm:text-4xl font-black text-ink tracking-tight">
            Acceptable Use Policy
          </h1>
          <p className="text-xs text-muted-foreground font-mono">Last updated: October 2025</p>

          <div className="space-y-6 text-sm text-muted-foreground leading-relaxed">
            <p>
              To maintain safe, trustworthy redirects across all Linkly domains, our security filters actively monitor and block malicious destinations.
            </p>
            <h2 className="font-display font-bold text-lg text-ink">Prohibited Content:</h2>
            <ul className="list-disc pl-5 space-y-2">
              <li>Phishing, credential harvesting, or fraudulent banking portals.</li>
              <li>Malware, ransomware, Trojan droppers, and spyware.</li>
              <li>Spam dissemination across social media or unsolicited email campaigns.</li>
              <li>Links bypassing age verification for prohibited materials.</li>
            </ul>
            <p className="pt-2">
              To report an abusive short link, please submit a report or email{" "}
              <a href="mailto:security@linkly.sh" className="font-bold underline text-ink">
                security@linkly.sh
              </a>
              .
            </p>
          </div>
        </div>
      </main>
      <MarketingFooter />
    </div>
  );
}
