"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { QRCodeSVG } from "qrcode.react";
import { toast } from "sonner";
import {
  Link2,
  ChevronDown,
  Sparkles,
  CheckCircle2,
  ExternalLink,
  Download,
  CalendarDays,
} from "lucide-react";
import { LinkDoc } from "@/types";

interface CreateLinkDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: (link: LinkDoc) => void;
}

export function CreateLinkDialog({
  open,
  onOpenChange,
  onSuccess,
}: CreateLinkDialogProps) {
  const [destinationUrl, setDestinationUrl] = useState("");
  const [customSlug, setCustomSlug] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [tagsInput, setTagsInput] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [showAdvanced, setShowAdvanced] = useState(false);
  const expiresAtInputRef = useRef<HTMLInputElement>(null);

  // UTM
  const [utmSource, setUtmSource] = useState("");
  const [utmMedium, setUtmMedium] = useState("");
  const [utmCampaign, setUtmCampaign] = useState("");

  const [loading, setLoading] = useState(false);
  const [createdLink, setCreatedLink] = useState<LinkDoc | null>(null);
  const [origin, setOrigin] = useState("https://linkly.sh");

  useEffect(() => {
    setOrigin(
      typeof window !== "undefined" ? window.location.origin : "https://linkly.sh"
    );
  }, []);

  const openExpiresPicker = (
    event?: React.MouseEvent<HTMLInputElement | HTMLButtonElement>
  ) => {
    const input = expiresAtInputRef.current;
    if (!input) return;

    const isUserTriggered =
      !event || event.type === "click" || event.type === "keydown";

    if (!isUserTriggered) return;

    try {
      if (typeof input.showPicker === "function") {
        input.showPicker();
        return;
      }
    } catch {
      // Some browsers block showPicker unless triggered by direct user action.
    }

    input.click();
  };

  const resetForm = () => {
    setDestinationUrl("");
    setCustomSlug("");
    setTitle("");
    setDescription("");
    setTagsInput("");
    setExpiresAt("");
    setUtmSource("");
    setUtmMedium("");
    setUtmCampaign("");
    setShowAdvanced(false);
    setCreatedLink(null);
  };

  const handleClose = (newOpen: boolean) => {
    if (!newOpen) {
      resetForm();
    }
    onOpenChange(newOpen);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!destinationUrl.trim()) {
      toast.error("Destination URL is required");
      return;
    }

    try {
      setLoading(true);
      const tags = tagsInput
        ? tagsInput
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean)
        : [];

      const res = await fetch("/api/links", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          destinationUrl: destinationUrl.trim(),
          customSlug: customSlug.trim() || undefined,
          title: title.trim() || undefined,
          description: description.trim() || undefined,
          tags: tags.length > 0 ? tags : undefined,
          expiresAt: expiresAt || null,
          utm:
            utmSource || utmMedium || utmCampaign
              ? {
                  source: utmSource.trim() || undefined,
                  medium: utmMedium.trim() || undefined,
                  campaign: utmCampaign.trim() || undefined,
                }
              : undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || "Failed to create link");
        return;
      }

      setCreatedLink(data.link);
      toast.success("Short link created!");
      if (onSuccess) onSuccess(data.link);
    } catch {
      toast.error("Failed to connect to server");
    } finally {
      setLoading(false);
    }
  };

  const host = typeof window !== "undefined" ? window.location.host : "linkly.sh";
  const shortUrl = createdLink ? `${origin}/${createdLink.shortCode}` : "";

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent
        className="w-[calc(100vw-1.5rem)] max-w-[520px] min-w-0 p-4 sm:p-8 max-h-[90vh] overflow-y-auto overflow-x-hidden"
        onInteractOutside={(e) => {
          if (loading) e.preventDefault();
        }}
        onEscapeKeyDown={(e) => {
          if (loading) e.preventDefault();
        }}
      >
        <DialogHeader className="min-w-0">
          <DialogTitle className="min-w-0 break-words">
            {createdLink ? "Link Created!" : "Create a Short Link"}
          </DialogTitle>
          <DialogDescription className="min-w-0 break-words">
            {createdLink
              ? "Your short URL is live, tracking clicks, and ready to share."
              : "Transform your destination URL into a memorable, trackable short link."}
          </DialogDescription>
        </DialogHeader>

        {!createdLink ? (
          <form onSubmit={handleSubmit} className="space-y-4 pt-2 min-w-0">
            <div>
              <label className="block text-xs font-bold text-ink uppercase tracking-wider mb-1.5">
                Destination URL *
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-muted-foreground">
                  <Link2 className="w-4 h-4" />
                </div>
                <Input
                  required
                  type="url"
                  placeholder="https://example.com/my-long-product-page"
                  value={destinationUrl}
                  onChange={(e) => setDestinationUrl(e.target.value)}
                  disabled={loading}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 min-w-0">
              <div className="min-w-0">
                <label className="block text-xs font-bold text-ink uppercase tracking-wider mb-1.5">
                  Custom Slug (Optional)
                </label>
                <div className="flex items-center rounded-xl border border-border bg-canvas px-3 h-11 min-w-0">
                  <span className="text-xs font-semibold text-muted-foreground pr-1 shrink-0 truncate">
                    {host}/
                  </span>
                  <input
                    type="text"
                    placeholder="my-link"
                    value={customSlug}
                    onChange={(e) =>
                      setCustomSlug(
                        e.target.value.toLowerCase().replace(/[^a-z0-9-_]/g, "")
                      )
                    }
                    disabled={loading}
                    className="w-full min-w-0 bg-transparent border-0 text-sm font-semibold text-ink focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
                    maxLength={30}
                  />
                </div>
              </div>

              <div className="min-w-0">
                <label className="block text-xs font-bold text-ink uppercase tracking-wider mb-1.5">
                  Link Title (Optional)
                </label>
                <Input
                  type="text"
                  placeholder="e.g. Summer Campaign 2025"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  disabled={loading}
                />
              </div>
            </div>

            {/* Expandable Advanced Options */}
            <div className="pt-1 min-w-0">
              <button
                type="button"
                onClick={() => setShowAdvanced(!showAdvanced)}
                className="text-left text-xs font-bold text-muted-foreground hover:text-ink flex items-center gap-1.5 py-1 focus:outline-none max-w-full break-words"
              >
                <ChevronDown
                  className={`w-4 h-4 transition-transform ${
                    showAdvanced ? "transform rotate-180" : ""
                  }`}
                />
                {showAdvanced ? "Hide Advanced Options" : "Show Advanced Options (UTM, Tags, Expiration)"}
              </button>

              {showAdvanced && (
                <div className="space-y-4 pt-3 border-t border-border mt-2 min-w-0">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 min-w-0">
                    <div className="min-w-0">
                      <label className="block text-xs font-bold text-ink uppercase tracking-wider mb-1">
                        Tags (comma-separated)
                      </label>
                      <Input
                        type="text"
                        placeholder="marketing, social, twitter"
                        value={tagsInput}
                        onChange={(e) => setTagsInput(e.target.value)}
                      />
                    </div>

                    <div className="min-w-0">
                      <label className="block text-xs font-bold text-ink uppercase tracking-wider mb-1">
                        Expiration Date
                      </label>
                      <div className="relative">
                        <Input
                          ref={expiresAtInputRef}
                          type="datetime-local"
                          value={expiresAt}
                          onChange={(e) => setExpiresAt(e.target.value)}
                          onClick={openExpiresPicker}
                          className="pr-12 appearance-none cursor-pointer [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:right-0 [&::-webkit-calendar-picker-indicator]:top-0 [&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:w-11 [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0"
                        />
                        <button
                          type="button"
                          aria-label="Open date and time picker"
                          onClick={openExpiresPicker}
                          className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-muted-foreground transition-colors hover:text-ink"
                        >
                          <CalendarDays className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="min-w-0">
                    <label className="block text-xs font-bold text-ink uppercase tracking-wider mb-2">
                      Campaign UTM Parameters
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 min-w-0">
                      <Input
                        placeholder="utm_source (e.g. twitter)"
                        value={utmSource}
                        onChange={(e) => setUtmSource(e.target.value)}
                        className="text-xs"
                      />
                      <Input
                        placeholder="utm_medium (e.g. social)"
                        value={utmMedium}
                        onChange={(e) => setUtmMedium(e.target.value)}
                        className="text-xs"
                      />
                      <Input
                        placeholder="utm_campaign (e.g. launch)"
                        value={utmCampaign}
                        onChange={(e) => setUtmCampaign(e.target.value)}
                        className="text-xs"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-4 border-t border-border min-w-0">
              <Button
                type="button"
                variant="outline"
                onClick={() => handleClose(false)}
                className="w-full sm:w-auto"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                isLoading={loading}
                className="w-full sm:w-auto font-bold px-6"
              >
                Create Link
              </Button>
            </div>
          </form>
        ) : (
          <div className="space-y-6 pt-2 min-w-0">
            <div className="flex items-start gap-2 text-emerald-600 font-semibold text-sm leading-relaxed min-w-0">
              <CheckCircle2 className="w-5 h-5 mt-0.5 shrink-0" />
              <span className="break-words whitespace-normal min-w-0">
                Your short link has been saved to your dashboard!
              </span>
            </div>

            <div className="relative mx-auto w-full max-w-[400px] min-w-0 overflow-hidden rounded-2xl border border-border bg-canvas p-3 sm:p-4">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center min-w-0">
                <div className="bg-white p-3 rounded-xl border border-border shadow-sm flex flex-col items-center shrink-0 mx-auto sm:mx-0">
                  <QRCodeSVG value={shortUrl} size={90} level="H" />
                </div>

                <div className="relative flex-1 min-w-0 w-full">
                  <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                    Live Short Link
                  </div>

                  <div className="relative flex w-full min-w-0 items-center gap-2 overflow-hidden rounded-xl border border-border bg-white p-2">
                    <a
                      href={shortUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block min-w-0 flex-1 truncate font-display font-bold text-ink text-base hover:underline break-all"
                      title={shortUrl}
                    >
                      {shortUrl}
                    </a>
                    <div className="shrink-0">
                      <CopyButton
                        value={shortUrl}
                        size="sm"
                        variant="primary"
                        className="shrink-0"
                      />
                    </div>
                  </div>

                  <div className="relative mt-2 flex flex-col sm:flex-row w-full min-w-0 items-start gap-2 text-xs text-muted-foreground">
                    <span className="shrink-0 font-medium">Points to:</span>
                    <span
                      className="block min-w-0 w-full break-all whitespace-normal"
                      title={createdLink.destinationUrl}
                    >
                      {createdLink.destinationUrl}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3 pt-2 min-w-0">
              <Button
                variant="ghost"
                onClick={resetForm}
                className="text-xs text-muted-foreground min-w-0 w-full sm:w-auto"
              >
                Create another link
              </Button>
              <Button
                variant="default"
                onClick={() => handleClose(false)}
                className="font-bold shrink-0 w-full sm:w-auto"
              >
                Done
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
