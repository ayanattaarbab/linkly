"use client";

import React from "react";
import { Card, CardContent } from "@/components/ui/card";

export function DomainsClient() {
  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-black text-ink tracking-tight">
          Domains
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          This feature is not available in the current version of Linkly.
        </p>
      </div>

      <Card className="border border-border bg-canvas-subtle">
        <CardContent className="p-6 sm:p-8">
          <p className="text-sm text-muted-foreground">
            Custom branded domains are not enabled for this build.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
