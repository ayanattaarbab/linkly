"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CopyButton } from "@/components/ui/copy-button";
import { QRCodeSVG } from "qrcode.react";
import {
  ArrowLeft,
  ExternalLink,
  MousePointerClick,
  Calendar,
  Globe,
  Smartphone,
  Download,
  Share2,
  Trash2,
  AlertTriangle,
  Compass,
  Laptop,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { formatDateDisplay, getClientOrigin } from "@/lib/utils";

interface LinkDetailClientProps {
  link: {
    _id: string;
    shortCode: string;
    destinationUrl: string;
    title?: string;
    description?: string;
    clicks: number;
    status: string;
    createdAt: string;
    expiresAt?: string | null;
  };
  analytics: {
    totalClicks: number;
    clicksOverTime: Array<{ date: string; clicks: number }>;
    topCountries: Array<{ country: string; code: string; clicks: number }>;
    devices: Array<{ device: string; clicks: number }>;
    browsers: Array<{ browser: string; clicks: number }>;
    referrers: Array<{ referrer: string; clicks: number }>;
  };
}

export function LinkDetailClient({ link, analytics }: LinkDetailClientProps) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [origin, setOrigin] = useState("https://linkly.sh");

  useEffect(() => {
    setOrigin(getClientOrigin());
  }, []);

  const shortUrl = `${origin}/${link.shortCode}`;

  const handleDelete = async () => {
    try {
      setDeleting(true);
      const res = await fetch(`/api/links/${link._id}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("Link deleted");
        router.push("/app/links");
      } else {
        toast.error("Failed to delete link");
      }
    } catch {
      toast.error("Network error");
    } finally {
      setDeleting(false);
      setDeleteDialogOpen(false);
    }
  };

  const downloadQr = (format: "svg" | "png") => {
    const svg = document.getElementById("link-detail-qr");
    if (!svg) return;

    if (format === "svg") {
      const svgData = new XMLSerializer().serializeToString(svg);
      const blob = new Blob([svgData], { type: "image/svg+xml;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `qr-${link.shortCode}.svg`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("QR Code downloaded as SVG");
      return;
    }

    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const img = new Image();
    img.onload = () => {
      canvas.width = 240;
      canvas.height = 240;
      if (ctx) {
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, 240, 240);
        ctx.drawImage(img, 30, 30);
        const png = canvas.toDataURL("image/png");
        const a = document.createElement("a");
        a.download = `qr-${link.shortCode}.png`;
        a.href = png;
        a.click();
      }
    };
    img.src = "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(svgData)));
    toast.success("QR Code downloaded as PNG");
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* Back button */}
      <div>
        <Button variant="ghost" size="sm" asChild className="gap-1.5 text-xs font-bold text-muted-foreground hover:text-ink">
          <Link href="/app/links">
            <ArrowLeft className="w-4 h-4" /> Back to Links
          </Link>
        </Button>
      </div>

      {/* Top Banner Card */}
      <Card>
        <CardContent className="p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 min-w-0">
            <div className="flex items-center gap-3">
              <h1 className="font-display text-2xl sm:text-3xl font-black text-ink tracking-tight truncate">
                /{link.shortCode}
              </h1>
              <Badge
                variant={link.status === "active" ? "success" : "warning"}
                className="capitalize"
              >
                {link.status}
              </Badge>
            </div>

            {link.title && (
              <p className="text-base font-semibold text-ink">{link.title}</p>
            )}

            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span>Points to:</span>
              <a
                href={link.destinationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-ink truncate max-w-md flex items-center gap-1 font-mono"
              >
                {link.destinationUrl}
                <ExternalLink className="w-3 h-3 shrink-0" />
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground pt-1">
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" /> Created {formatDateDisplay(link.createdAt)}
              </span>
              {link.expiresAt && (
                <span>&bull; Expires {formatDateDisplay(link.expiresAt)}</span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <CopyButton value={shortUrl} variant="primary" size="default" />
            <Button
              variant="outline"
              size="default"
              onClick={() => setDeleteDialogOpen(true)}
              disabled={deleting}
              className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      <Dialog
        open={deleteDialogOpen}
        onOpenChange={(next) => {
          if (deleting && !next) return;
          setDeleteDialogOpen(next);
        }}
      >
        <DialogContent className="max-w-md w-[calc(100vw-1.5rem)] sm:w-full">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600">
              <AlertTriangle className="w-5 h-5" /> Delete Short Link
            </DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Are you sure you want to permanently delete{" "}
            <strong className="text-ink font-mono">/{link.shortCode}</strong>? Anyone clicking this short link will receive a 404 error, and its associated click history will be purged.
          </p>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)} disabled={deleting}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              className="font-bold"
              disabled={deleting}
              isLoading={deleting}
            >
              Yes, Delete Permanently
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 2-Column: QR Code & Overall Metric */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Total clicks */}
        <Card>
          <CardContent className="p-6 flex flex-col justify-between h-full">
            <div className="flex items-center justify-between text-muted-foreground mb-4">
              <span className="text-xs font-bold uppercase tracking-wider">Total Clicks</span>
              <MousePointerClick className="w-5 h-5 text-ink" />
            </div>
            <div>
              <div className="font-display text-4xl sm:text-5xl font-black text-ink">
                {link.clicks}
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                All-time engagement on this short link
              </p>
            </div>
          </CardContent>
        </Card>

        {/* QR Code generator preview */}
        <Card className="lg:col-span-2">
          <CardContent className="p-6 flex flex-col sm:flex-row lg:flex-row items-center justify-between gap-6">
            <div className="bg-canvas p-4 rounded-2xl border border-border shrink-0">
              <QRCodeSVG
                id="link-detail-qr"
                value={shortUrl}
                size={120}
                level="H"
              />
            </div>
            <div className="space-y-2 flex-1 min-w-0 w-full">
              <h3 className="font-display font-bold text-lg text-ink">High-Res Vector QR Code</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Download this dynamic QR code for print packaging, merchandise, presentations, or store displays.
              </p>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => downloadQr("svg")}
                  className="gap-2 font-bold text-xs mt-2"
                >
                  <Download className="w-3.5 h-3.5" /> Download SVG
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => downloadQr("png")}
                  className="gap-2 font-bold text-xs mt-2"
                >
                  <Download className="w-3.5 h-3.5" /> Download PNG
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Click Trend Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Clicks Trend Over Time</CardTitle>
        </CardHeader>
        <CardContent>
          {analytics.clicksOverTime.length > 0 ? (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={analytics.clicksOverTime} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="linkClickGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#C8F169" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#C8F169" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="date" stroke="#73796F" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="#73796F" fontSize={11} tickLine={false} axisLine={false} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#141713",
                      borderRadius: "12px",
                      color: "#FFFFFF",
                      border: "none",
                      fontSize: "12px",
                    }}
                    labelStyle={{ color: "#C8F169", fontWeight: 700 }}
                  />
                  <Area
                    type="monotone"
                    dataKey="clicks"
                    stroke="#141713"
                    strokeWidth={2.5}
                    fill="url(#linkClickGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="py-12 text-center text-xs text-muted-foreground">
              No click trends recorded for this link yet.
            </div>
          )}
        </CardContent>
      </Card>

      {/* Breakdown: Countries & Referrers */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Globe className="w-4 h-4 text-ink" /> Top Countries
            </CardTitle>
          </CardHeader>
          <CardContent>
            {analytics.topCountries.length > 0 ? (
              <div className="space-y-3">
                {analytics.topCountries.map((c) => (
                  <div key={c.country} className="flex items-center justify-between text-xs py-1.5 border-b border-border">
                    <span className="font-semibold text-ink">{c.country}</span>
                    <span className="font-bold text-ink">{c.clicks} clicks</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">No geographic data collected yet.</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Compass className="w-4 h-4 text-ink" /> Referrer Sources
            </CardTitle>
          </CardHeader>
          <CardContent>
            {analytics.referrers.length > 0 ? (
              <div className="space-y-3">
                {analytics.referrers.map((r) => (
                  <div key={r.referrer} className="flex items-center justify-between text-xs py-1.5 border-b border-border">
                    <span className="font-semibold text-ink">{r.referrer}</span>
                    <span className="font-bold text-ink">{r.clicks} clicks</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">No referral sources logged yet.</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-ink" /> Device Categories
            </CardTitle>
          </CardHeader>
          <CardContent>
            {analytics.devices.length > 0 ? (
              <div className="space-y-3">
                {analytics.devices.map((d) => (
                  <div key={d.device} className="flex items-center justify-between text-xs py-1.5 border-b border-border">
                    <span className="font-semibold text-ink capitalize">{d.device}</span>
                    <span className="font-bold text-ink">{d.clicks} clicks</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">No device data logged yet.</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Laptop className="w-4 h-4 text-ink" /> Browser Families
            </CardTitle>
          </CardHeader>
          <CardContent>
            {analytics.browsers.length > 0 ? (
              <div className="space-y-3">
                {analytics.browsers.map((b) => (
                  <div key={b.browser} className="flex items-center justify-between text-xs py-1.5 border-b border-border">
                    <span className="font-semibold text-ink">{b.browser}</span>
                    <span className="font-bold text-ink">{b.clicks} clicks</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">No browser data logged yet.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
