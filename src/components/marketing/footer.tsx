import React from "react";
import Link from "next/link";
import { LinklyLogo } from "@/components/brand/logo";
import { siteConfig } from "@/config/site";

export function MarketingFooter() {
  return (
    <footer className="border-t border-border bg-[#f7f8f3]">
      <div className="page-shell py-12 sm:py-16">
        <div className="grid gap-10 md:grid-cols-[1.2fr_0.8fr_0.8fr_0.8fr]">
          <div>
            <LinklyLogo size="md" />
            <p className="mt-5 max-w-sm text-sm leading-6 text-muted-foreground">
              Linkly helps you turn long URLs into cleaner, more manageable links
              and understand how people engage with them.
            </p>
          </div>

          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              Product
            </p>
            <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
              {siteConfig.footerLinks.product.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="hover:text-ink transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              Company
            </p>
            <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
              {siteConfig.footerLinks.company.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="hover:text-ink transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              Legal
            </p>
            <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
              {siteConfig.footerLinks.legal.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="hover:text-ink transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-border pt-6 text-xs text-muted-foreground">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p>© {new Date().getFullYear()} Linkly.</p>
            <p>Short links, clearer sharing.</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
