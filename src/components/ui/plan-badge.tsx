import React from "react";
import { Badge } from "@/components/ui/badge";
import { PlanTier } from "@/config/plans";
import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export function PlanBadge({
  plan,
  className,
}: {
  plan?: PlanTier | string;
  className?: string;
}) {
  const isPro = plan === "pro";

  if (isPro) {
    return (
      <Badge
        variant="primary"
        className={cn(
          "gap-1 bg-lime-brand text-ink border border-lime-dark/30 font-bold px-2 py-0.5 shadow-sm text-xs",
          className
        )}
      >
        <Sparkles className="w-3 h-3 fill-ink" />
        PRO
      </Badge>
    );
  }

  return (
    <Badge
      variant="secondary"
      className={cn("bg-canvas-subtle text-ink font-semibold border-border px-2 py-0.5 text-xs", className)}
    >
      FREE
    </Badge>
  );
}
