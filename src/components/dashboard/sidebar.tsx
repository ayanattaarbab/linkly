"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LinklyLogo } from "@/components/brand/logo";
import { PlanBadge } from "@/components/ui/plan-badge";
import { Button } from "@/components/ui/button";
import {
  LayoutDashboard,
  Link2,
  BarChart3,
  QrCode,
  CreditCard,
  Settings,
  Sparkles,
  LogOut,
  X,
} from "lucide-react";
import { signOut } from "next-auth/react";
import { cn } from "@/lib/utils";

interface SidebarProps {
  user?: {
    name?: string | null;
    email?: string | null;
    image?: string | null;
    plan?: string;
  };
  onCreateLinkClick?: () => void;
  onClose?: () => void;
  className?: string;
}

const navItems = [
  { label: "Overview", href: "/app", icon: LayoutDashboard },
  { label: "Links", href: "/app/links", icon: Link2 },
  { label: "Analytics", href: "/app/analytics", icon: BarChart3 },
  { label: "QR Codes", href: "/app/qr-codes", icon: QrCode },
  { label: "Billing", href: "/app/billing", icon: CreditCard },
  { label: "Settings", href: "/app/settings", icon: Settings },
];

export function DashboardSidebar({
  user,
  onClose,
  className,
}: SidebarProps) {
  const pathname = usePathname();
  const isPro = user?.plan === "pro";

  return (
    <aside
      className={cn(
        "w-64 h-dvh sticky top-0 overflow-hidden border-r border-border bg-white flex flex-col justify-between shrink-0",
        className
      )}
    >
      {/* Top Section: Brand + Navigation */}
      <div className="flex flex-col min-h-0">
        {/* Brand Header */}
        <div className="h-16 flex items-center justify-between px-6 border-b border-border shrink-0">
          <div onClick={() => onClose?.()}>
            <LinklyLogo size="sm" href="/app" />
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close sidebar"
              className="lg:hidden p-1.5 -mr-1.5 text-muted-foreground hover:text-ink rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Navigation links (extra bottom padding below Settings) */}
        <nav className="px-3 pt-4 pb-8 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/app"
                ? pathname === "/app"
                : pathname?.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => onClose?.()}
                className={cn(
                  "group relative flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm tracking-[-0.01em] transition-all duration-300",
                  isActive
                    ? "text-ink font-semibold bg-canvas/70"
                    : "text-muted-foreground hover:text-ink hover:bg-canvas/40"
                )}
              >
                <span
                  className={cn(
                    "absolute inset-x-1.5 top-1/2 h-[1.5px] -translate-y-1/2 rounded-full bg-gradient-to-r from-transparent via-lime-brand/80 to-transparent opacity-0 transition-all duration-300",
                    isActive ? "opacity-100" : "group-hover:opacity-70"
                  )}
                />
                <Icon
                  className={cn(
                    "relative z-10 w-4 h-4 shrink-0 transition-colors duration-300",
                    isActive ? "text-ink" : "text-muted-foreground group-hover:text-ink"
                  )}
                />
                <span className="relative z-10 transition-colors duration-300">
                  {item.label}
                </span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom Profile & Plan Box */}
      <div className="p-3.5 border-t border-border space-y-2.5 shrink-0">
        {/* Upgrade card if on Free plan */}
        {!isPro && (
          <div className="p-3 rounded-2xl bg-canvas border border-border space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-ink">Free Plan</span>
              <PlanBadge plan="free" />
            </div>
            <p className="text-[11px] text-muted-foreground leading-snug">
              Unlock advanced analytics, bulk links, and higher-volume usage.
            </p>
            <Button
              variant="default"
              size="sm"
              asChild
              className="w-full text-xs font-bold gap-1.5 h-8 rounded-lg"
            >
              <Link href="/app/billing" onClick={() => onClose?.()}>
                <Sparkles className="w-3 h-3 text-lime-brand fill-lime-brand" />
                Upgrade to Pro
              </Link>
            </Button>
          </div>
        )}

        {/* User Card */}
        <div className="flex items-center justify-between p-2 rounded-xl bg-canvas-subtle/60 border border-border/60">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full bg-ink text-white font-bold text-xs flex items-center justify-center shrink-0">
              {user?.email?.charAt(0).toUpperCase() || "U"}
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold text-ink truncate">
                {user?.name || user?.email?.split("@")[0]}
              </div>
              <div className="text-[10px] text-muted-foreground truncate">
                {user?.email}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => signOut({ callbackUrl: "/" })}
            title="Sign out"
            className="p-1.5 text-muted-foreground hover:text-ink rounded-lg transition-colors shrink-0"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
