import { MarketingNavbar } from "@/components/marketing/navbar";
import { MarketingFooter } from "@/components/marketing/footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Mail, MessageSquare, ShieldCheck } from "lucide-react";

export default function ContactPage() {
  return (
    <div className="min-h-screen flex flex-col bg-canvas">
      <MarketingNavbar />
      <main className="flex-1 py-16">
        <div className="container max-w-2xl mx-auto px-4 sm:px-6">
          <div className="bg-white p-8 sm:p-12 rounded-3xl border border-border shadow-sm space-y-6">
            <h1 className="font-display text-3xl font-black text-ink tracking-tight">
              Get in touch with Linkly
            </h1>
            <p className="text-sm text-muted-foreground">
              Have a question about subscriptions or custom integrations? We would love to hear from you.
            </p>

            <div className="space-y-4 pt-2">
              <div className="flex items-center gap-3 p-4 rounded-2xl bg-canvas border border-border">
                <Mail className="w-5 h-5 text-ink" />
                <div>
                  <div className="text-xs font-bold text-ink">Email Support</div>
                  <a href="mailto:support@linkly.sh" className="text-sm font-semibold text-lime-dark hover:underline">
                    support@linkly.sh
                  </a>
                </div>
              </div>

              <div className="flex items-center gap-3 p-4 rounded-2xl bg-canvas border border-border">
                <ShieldCheck className="w-5 h-5 text-emerald-600" />
                <div>
                  <div className="text-xs font-bold text-ink">Trust &amp; Security / Abuse Reports</div>
                  <a href="mailto:security@linkly.sh" className="text-sm font-semibold text-ink hover:underline">
                    security@linkly.sh
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      <MarketingFooter />
    </div>
  );
}
