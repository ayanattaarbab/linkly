"use client";

import React, { useState, useEffect } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CopyButton } from "@/components/ui/copy-button";
import { QRCodeSVG } from "qrcode.react";
import { toast } from "sonner";
import { Download, Sparkles, QrCode, Palette, Link2 } from "lucide-react";
import Link from "next/link";

export function QrManager({ userPlan }: { userPlan: string }) {
  const [links, setLinks] = useState<any[]>([]);
  const [selectedLinkCode, setSelectedLinkCode] = useState("");
  const [customValue, setCustomValue] = useState("");
  const [fgColor, setFgColor] = useState("#141713");
  const [bgColor, setBgColor] = useState("#FFFFFF");
  const [origin, setOrigin] = useState("https://linkly.sh");
  const [loading, setLoading] = useState(true);
  const isPro = userPlan === "pro";

  useEffect(() => {
    setOrigin(typeof window !== "undefined" ? window.location.origin : "https://linkly.sh");
  }, []);

  useEffect(() => {
    async function loadLinks() {
      try {
        setLoading(true);
        const res = await fetch("/api/links?limit=50");
        const data = await res.json();
        if (res.ok && data.links?.length > 0) {
          setLinks(data.links);
          setSelectedLinkCode(data.links[0].shortCode);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadLinks();
  }, []);

  const host = origin;
  const effectiveUrl = selectedLinkCode
    ? `${host}/${selectedLinkCode}`
    : customValue || `${host}/sample`;

  if (loading && links.length === 0) {
    return (
      <div className="space-y-8 animate-pulse">
        <div className="h-8 w-56 rounded-md bg-slate-200/80" />
        <div className="h-4 w-80 rounded-md bg-slate-200/70" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-6">
            <div className="rounded-2xl border border-border bg-white p-6">
              <div className="h-6 w-40 rounded-md bg-slate-200/80" />
              <div className="mt-4 h-11 w-full rounded-xl bg-slate-200/80" />
              <div className="mt-6 h-24 w-full rounded-xl bg-slate-200/80" />
            </div>
          </div>
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-border bg-white p-6">
              <div className="mx-auto h-60 w-60 rounded-2xl bg-slate-200/80" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  const downloadPng = () => {
    const svg = document.getElementById("qr-manager-svg");
    if (!svg) return;
    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const img = new Image();

    img.onload = () => {
      canvas.width = 400;
      canvas.height = 400;
      if (ctx) {
        ctx.fillStyle = bgColor;
        ctx.fillRect(0, 0, 400, 400);
        ctx.drawImage(img, 40, 40, 320, 320);
        const png = canvas.toDataURL("image/png");
        const a = document.createElement("a");
        a.download = `linkly-qr-${selectedLinkCode || "code"}.png`;
        a.href = png;
        a.click();
        toast.success("High-res PNG downloaded!");
      }
    };

    img.src = "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(svgData)));
  };

  const downloadSvg = () => {
    const svg = document.getElementById("qr-manager-svg");
    if (!svg) return;
    const svgData = new XMLSerializer().serializeToString(svg);
    const blob = new Blob([svgData], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.download = `linkly-qr-${selectedLinkCode || "code"}.svg`;
    a.href = url;
    a.click();
    toast.success("Vector SVG downloaded!");
  };

  const getLinkLabel = (link: any) => `/${link.shortCode}`;

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-black text-ink tracking-tight">
          QR Code Studio
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Generate, customize, and export print-ready QR codes for your short links.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Controls Column (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Select Link to Encode</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {links.length > 0 ? (
                <div>
                  <label className="block text-xs font-bold text-ink uppercase tracking-wider mb-2">
                    Choose from your created links
                  </label>
                  <select
                    value={selectedLinkCode}
                    onChange={(e) => {
                      setSelectedLinkCode(e.target.value);
                      setCustomValue("");
                    }}
                    className="w-full h-11 px-3.5 text-sm font-semibold rounded-xl border border-border bg-white text-ink focus:outline-none focus:ring-2 focus:ring-lime-brand"
                  >
                    {links.map((link) => (
                      <option key={link._id} value={link.shortCode}>
                        {getLinkLabel(link)}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-bold text-ink uppercase tracking-wider mb-2">
                    Custom URL / Destination
                  </label>
                  <Input
                    placeholder="https://example.com"
                    value={customValue}
                    onChange={(e) => {
                      setCustomValue(e.target.value);
                      setSelectedLinkCode("");
                    }}
                  />
                </div>
              )}

              {/* Color Customization (Pro Feature) */}
              <div className="pt-4 border-t border-border space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Palette className="w-4 h-4 text-ink" />
                    <span className="font-display font-bold text-sm text-ink">
                      Color Customization
                    </span>
                  </div>
                  {!isPro && (
                    <Badge variant="primary" className="text-[10px] uppercase font-bold">
                      PRO ONLY
                    </Badge>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-ink uppercase tracking-wider mb-1">
                      Foreground Color
                    </label>
                    <div className="flex items-center gap-3">
                      <input
                        type="color"
                        disabled={!isPro}
                        value={fgColor}
                        onChange={(e) => setFgColor(e.target.value)}
                        className="h-11 w-11 cursor-pointer rounded-lg border-0 bg-transparent p-0 disabled:opacity-50"
                      />
                      <Input
                        disabled={!isPro}
                        value={fgColor}
                        onChange={(e) => setFgColor(e.target.value)}
                        className="font-mono text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-ink uppercase tracking-wider mb-1">
                      Background Color
                    </label>
                    <div className="flex items-center gap-3">
                      <input
                        type="color"
                        disabled={!isPro}
                        value={bgColor}
                        onChange={(e) => setBgColor(e.target.value)}
                        className="h-11 w-11 cursor-pointer rounded-lg border-0 bg-transparent p-0 disabled:opacity-50"
                      />
                      <Input
                        disabled={!isPro}
                        value={bgColor}
                        onChange={(e) => setBgColor(e.target.value)}
                        className="font-mono text-xs"
                      />
                    </div>
                  </div>
                </div>

                {!isPro && (
                  <p className="text-xs text-muted-foreground pt-1">
                    Free users can download standard black &amp; white QR codes.{" "}
                    <Link href="/app/billing" className="text-ink font-bold hover:underline">
                      Upgrade to Pro
                    </Link>{" "}
                    to customize brand colors.
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Live Preview Column (5 cols) */}
        <div className="lg:col-span-5">
          <Card>
            <CardHeader className="text-center">
              <CardTitle className="text-lg">Live QR Code Preview</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col items-center space-y-6">
              <div
                style={{ backgroundColor: isPro ? bgColor : "#FFFFFF" }}
                className="p-6 rounded-3xl border border-border shadow-md flex items-center justify-center transition-colors"
              >
                <QRCodeSVG
                  id="qr-manager-svg"
                  value={effectiveUrl}
                  size={200}
                  level="H"
                  fgColor={isPro ? fgColor : "#141713"}
                  bgColor={isPro ? bgColor : "#FFFFFF"}
                />
              </div>

              <div className="w-full text-center space-y-2">
                <div className="text-xs font-mono font-bold text-ink truncate px-4 py-2 rounded-xl bg-canvas border border-border">
                  {effectiveUrl}
                </div>
                <div className="flex justify-center">
                  <CopyButton value={effectiveUrl} size="sm" />
                </div>
              </div>

              <div className="w-full grid grid-cols-2 gap-3 pt-2">
                <Button
                  variant="primary"
                  onClick={downloadPng}
                  className="w-full font-bold text-xs gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" /> PNG (Raster)
                </Button>
                <Button
                  variant="outline"
                  onClick={downloadSvg}
                  className="w-full font-bold text-xs gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" /> SVG (Vector)
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
