"use client";

import React from "react";
import { PlanBadge } from "@/components/ui/plan-badge";
import { Button } from "@/components/ui/button";
import { Menu, Plus } from "lucide-react";
import { LinklyLogo } from "@/components/brand/logo";

interface HeaderProps {
  user?: {
    name?: string | null;
    email?: string | null;
    plan?: string;
  };
  onMenuToggle: () => void;
  onCreateLinkClick: () => void;
}

export function DashboardHeader({
  user,
  onMenuToggle,
  onCreateLinkClick,
}: HeaderProps) {
  return (
    <header className="h-16 border-b border-border bg-white px-4 sm:px-8 flex items-center justify-between sticky top-0 z-30">
      <div className="flex items-center gap-3">
        {/* Mobile menu trigger */}
        <button
          onClick={onMenuToggle}
          className="lg:hidden p-2 text-muted-foreground hover:text-ink rounded-lg focus:outline-none"
          aria-label="Open sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Mobile logo only */}
        <div className="lg:hidden">
          <LinklyLogo size="sm" iconOnly href="/app" />
        </div>

        <div className="hidden sm:flex items-center gap-2">
          <span className="text-xs font-semibold text-muted-foreground">Workspace</span>
          <span className="text-muted-foreground/60">/</span>
          <span className="text-sm font-bold text-ink truncate max-w-[200px]">
            {user?.name || user?.email?.split("@")[0]}&apos;s Links
          </span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <PlanBadge plan={user?.plan || "free"} />

        <Button
          variant="primary"
          size="sm"
          onClick={onCreateLinkClick}
          className="font-bold gap-1 rounded-xl shadow-sm text-xs sm:text-sm px-3.5"
        >
          <Plus className="w-3.5 h-3.5 stroke-[3]" /> Create Link
        </Button>
      </div>
    </header>
  );
}
