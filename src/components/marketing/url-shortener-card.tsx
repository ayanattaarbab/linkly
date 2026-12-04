"use client";

import React, { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { QRCodeSVG } from "qrcode.react";
import { toast } from "sonner";
import {
  Link2,
  Sparkles,
  CheckCircle2,
  RotateCcw,
  Download,
  ExternalLink,
} from "lucide-react";
import { LinkDoc } from "@/types";

export function UrlShortenerCard() {
  const [destinationUrl, setDestinationUrl] = useState("");
  const [customSlug, setCustomSlug] = useState("");
  const [loading, setLoading] = useState(false);
  const [resultLink, setResultLink] = useState<LinkDoc | null>(null);
  const [origin, setOrigin] = useState("https://linkly.sh");

  useEffect(() => {
    setOrigin(typeof window !== "undefined" ? window.location.origin : "https://linkly.sh");
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!destinationUrl.trim()) {
      toast.error("Please enter a destination URL");
      return;
    }

    try {
      setLoading(true);
      const res = await fetch("/api/links", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          destinationUrl: destinationUrl.trim(),
          customSlug: customSlug.trim() || undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || "Failed to shorten URL");
        return;
      }

      setResultLink(data.link);
      toast.success("Short link created successfully!");
    } catch {
      toast.error("An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setDestinationUrl("");
    setCustomSlug("");
    setResultLink(null);
  };

  const downloadQrCode = () => {
    const svg = document.getElementById("hero-qr-code");
    if (!svg) return;

    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const img = new Image();

    img.onload = () => {
      canvas.width = img.width + 40;
      canvas.height = img.height + 40;
      if (ctx) {
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 20, 20);
        const pngFile = canvas.toDataURL("image/png");
        const downloadLink = document.createElement("a");
        downloadLink.download = `linkly-${resultLink?.shortCode}-qr.png`;
        downloadLink.href = pngFile;
        downloadLink.click();
      }
    };

    img.src = "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(svgData)));
    toast.success("QR Code downloaded as PNG");
  };

  const host = origin.replace(/^https?:\/\//, "");
  const shortUrl = resultLink ? `${origin}/${resultLink.shortCode}` : "";

  return (
    <div className="w-full max-w-3xl mx-auto">
      <div className="relative overflow-hidden rounded-[30px] border border-border/80 bg-white/95 shadow-[0_20px_60px_rgba(20,23,19,0.08)] backdrop-blur-xl">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(200,241,105,0.12),transparent_45%)]" />

        <div className="relative p-4 sm:p-6 lg:p-8">
          {!resultLink ? (
            <form onSubmit={handleSubmit} className="min-h-[250px] flex flex-col justify-center space-y-4">
              <div className="rounded-[18px] border border-border bg-white transition-all duration-200 focus-within:border-lime-brand focus-within:shadow-[0_0_0_2px_rgba(200,241,105,0.18)]">
                <div className="flex items-center gap-3 px-4 py-3">
                  <Link2 className="w-5 h-5 text-ink/60 shrink-0" />
                  <input
                    type="url"
                    required
                    placeholder="Paste your long link here... (e.g. https://example.com/very-long-url)"
                    value={destinationUrl}
                    onChange={(e) => setDestinationUrl(e.target.value)}
                    className="w-full h-12 border-0 bg-transparent px-0 text-base sm:text-lg text-ink placeholder:text-muted-foreground/80 shadow-none outline-none ring-0 focus:outline-none focus:ring-0"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
                <div className="flex items-center h-[52px] rounded-[16px] border border-border bg-white px-3 sm:px-4 shadow-sm transition-all duration-200 focus-within:border-lime-brand focus-within:shadow-[0_0_0_2px_rgba(200,241,105,0.18)]">
                  <span className="shrink-0 pr-2 text-sm font-semibold text-muted-foreground">{host}/</span>
                  <input
                    type="text"
                    placeholder="custom-slug (optional)"
                    value={customSlug}
                    onChange={(e) => setCustomSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-_]/g, ""))}
                    className="w-full bg-transparent border-0 text-sm font-semibold text-ink placeholder:text-muted-foreground/70 appearance-none shadow-none outline-none ring-0 focus:outline-none focus:ring-0"
                    maxLength={30}
                  />
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  isLoading={loading}
                  className="h-[52px] w-full sm:w-[190px] rounded-2xl text-base font-extrabold shadow-[0_10px_24px_rgba(200,241,105,0.22)] transition-all"
                >
                  <span className="inline-flex items-center gap-2">
                    <Sparkles className="w-4 h-4 fill-ink" />
                    Shorten URL
                  </span>
                </Button>
              </div>

              <div className="flex flex-col gap-2 pt-2 text-[11px] font-medium text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
                <span>Free forever • No credit card required</span>
                <span>Automatic QR code &amp; click tracking</span>
              </div>
            </form>
          ) : (
            <div className="min-h-[250px] flex flex-col justify-between space-y-5">
              <div className="flex items-center justify-between gap-3 border-b border-border pb-4">
                <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700">
                  <CheckCircle2 className="w-4 h-4" />
                  Your link is ready
                </div>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleReset}
                  className="text-xs text-muted-foreground hover:text-ink gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Shorten another
                </Button>
              </div>

              <div className="grid gap-5 lg:grid-cols-[auto_1fr] lg:items-center">
                <div className="mx-auto flex h-[132px] w-[132px] items-center justify-center rounded-2xl border border-border bg-white p-3 shadow-sm">
                  <QRCodeSVG id="hero-qr-code" value={shortUrl} size={110} level="H" includeMargin={false} />
                </div>

                <div className="space-y-3 min-w-0">
                  <div>
                    <div className="mb-1 text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                      Shortened URL
                    </div>
                    <div className="flex items-center gap-2 rounded-2xl border border-border bg-canvas-subtle px-3 py-2.5">
                      <a
                        href={shortUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="min-w-0 flex-1 truncate font-display text-sm font-black text-ink hover:underline"
                      >
                        {shortUrl}
                      </a>
                      <CopyButton value={shortUrl} size="sm" variant="primary" />
                    </div>
                  </div>

                  <div>
                    <div className="mb-1 text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                      Destination
                    </div>
                    <p className="truncate text-sm text-muted-foreground" title={resultLink.destinationUrl}>
                      {resultLink.destinationUrl}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-1">
                    <button
                      type="button"
                      onClick={downloadQrCode}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-ink"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Save QR
                    </button>

                    <a
                      href={shortUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink hover:underline"
                    >
                      Open link
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
