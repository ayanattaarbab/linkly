"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CopyButton } from "@/components/ui/copy-button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  Search,
  MoreVertical,
  ExternalLink,
  BarChart3,
  Trash2,
  Edit2,
  QrCode,
  Download,
  Upload,
  RefreshCw,
  Plus,
  AlertTriangle,
  Check,
  Sparkles,
  Filter,
  ChevronDown,
} from "lucide-react";
import { toast } from "sonner";
import { QRCodeSVG } from "qrcode.react";


function LinksSkeleton() {
  return (
    <div className="space-y-6 sm:space-y-8 animate-pulse">
      {/* Search / filter bar */}
      <Card>
        <CardContent className="p-3 sm:p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="h-10 w-full sm:w-80 rounded-xl bg-slate-200/60 border border-border/70" />
          <div className="flex items-center gap-2 w-full sm:w-auto sm:shrink-0">
            <div className="h-10 flex-1 sm:w-36 sm:flex-none rounded-xl bg-slate-200/60 border border-border/70" />
            <div className="h-10 w-10 shrink-0 rounded-xl bg-slate-200/60 border border-border/70" />
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card className="overflow-hidden">
        <CardContent className="p-0">
          <div className="h-11 w-full bg-slate-200/60 border-b border-border" />
          <div className="divide-y divide-border">
            {[5, 4, 6, 4, 5].map((w, i) => (
              <div key={i} className="flex items-center justify-between gap-4 px-3 sm:px-6 py-4">
                <div className="space-y-2 flex-1 min-w-0">
                  <div
                    className="h-3.5 rounded-md bg-slate-200/70 border border-border/60"
                    style={{ width: `${w * 10}%` }}
                  />
                  <div className="h-3 w-1/3 rounded-md bg-slate-200/50" />
                </div>
                <div className="h-5 w-14 shrink-0 rounded-full bg-slate-200/60 border border-border/70" />
                <div className="h-8 w-8 shrink-0 rounded-lg bg-slate-200/50 border border-border/60" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export function LinksManager() {
  const router = useRouter();
  const [links, setLinks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Modals state
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [linkToDelete, setLinkToDelete] = useState<any | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [editSaving, setEditSaving] = useState(false);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [activeQrLink, setActiveQrLink] = useState<any | null>(null);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [linkToEdit, setLinkToEdit] = useState<any | null>(null);
  const [editDestination, setEditDestination] = useState("");
  const [editTitle, setEditTitle] = useState("");

  // Bulk creation modal
  const [bulkModalOpen, setBulkModalOpen] = useState(false);
  const [bulkCsvText, setBulkCsvText] = useState("");
  const [bulkLoading, setBulkLoading] = useState(false);
  const [origin, setOrigin] = useState("https://linkly.sh");
  const [plan, setPlan] = useState<"free" | "pro">("free");

  useEffect(() => {
    setOrigin(typeof window !== "undefined" ? window.location.origin : "https://linkly.sh");
  }, []);

  useEffect(() => {
    const fetchPlan = async () => {
      try {
        const res = await fetch("/api/billing/status");
        const data = await res.json();
        if (res.ok && (data.plan === "free" || data.plan === "pro")) {
          setPlan(data.plan);
        }
      } catch {
        // ignore for unauthenticated or failed fetchs
      }
    };

    fetchPlan();
  }, []);

  const fetchLinks = useCallback(async () => {
    try {
      setLoading(true);
      const query = new URLSearchParams({
        page: page.toString(),
        limit: "10",
        search,
        status: statusFilter,
      });

      const res = await fetch(`/api/links?${query.toString()}`);
      const data = await res.json();

      if (res.ok) {
        setLinks(data.links || []);
        setTotalPages(data.pagination?.totalPages || 1);
        setTotalCount(data.pagination?.totalCount || 0);
      }
    } catch {
      toast.error("Failed to load links");
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter]);

  useEffect(() => {
    fetchLinks();
  }, [fetchLinks]);

  // Listen to global link creation event
  useEffect(() => {
    const handleCreated = () => fetchLinks();
    window.addEventListener("linkly:linkCreated", handleCreated);
    return () => window.removeEventListener("linkly:linkCreated", handleCreated);
  }, [fetchLinks]);

  const handleDelete = async () => {
    if (!linkToDelete) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/links/${linkToDelete._id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        toast.success("Link deleted successfully");
        setDeleteModalOpen(false);
        setLinkToDelete(null);
        fetchLinks();
      } else {
        const data = await res.json();
        toast.error(data.error || "Failed to delete link");
      }
    } catch {
      toast.error("Network error while deleting");
    } finally {
      setDeleting(false);
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!linkToEdit) return;

    setEditSaving(true);
    try {
      const res = await fetch(`/api/links/${linkToEdit._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          destinationUrl: editDestination.trim(),
          title: editTitle.trim(),
        }),
      });

      const data = await res.json();
      if (res.ok) {
        toast.success("Link updated successfully");
        setEditModalOpen(false);
        setLinkToEdit(null);
        fetchLinks();
      } else {
        toast.error(data.error || "Failed to update link");
      }
    } catch {
      toast.error("Network error while updating link");
    } finally {
      setEditSaving(false);
    }
  };

  const isPro = plan === "pro";

  const handleUpgradePrompt = () => router.push("/app/billing");

  const handleProBulkClick = () => {
    if (!isPro) {
      handleUpgradePrompt();
      return;
    }
    setBulkModalOpen(true);
  };

  const handleExportCsv = async () => {
    if (!isPro) {
      handleUpgradePrompt();
      return;
    }

    try {
      const res = await fetch("/api/links/export");
      if (!res.ok) {
        const data = await res.json();
        toast.error(data.error || "Failed to export CSV. Pro feature required.");
        return;
      }
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `linkly-links-${Date.now()}.csv`;
      a.click();
      toast.success("CSV export downloaded!");
    } catch {
      toast.error("Failed to download CSV");
    }
  };

  const handleBulkSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isPro) {
      handleUpgradePrompt();
      return;
    }

    const lines = bulkCsvText.split("\n").filter((l) => l.trim().length > 0);
    const urls = lines.map((line) => {
      const parts = line.split(",").map((p) => p.trim());
      return { url: parts[0], title: parts[1] || undefined };
    });

    if (urls.length === 0) {
      toast.error("Please enter at least one URL");
      return;
    }

    try {
      setBulkLoading(true);
      const res = await fetch("/api/links/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ urls }),
      });

      const data = await res.json();
      if (res.ok) {
        const successes = data.results.filter((r: any) => r.status === "success").length;
        toast.success(`Bulk creation completed: ${successes} / ${urls.length} links created!`);
        setBulkModalOpen(false);
        setBulkCsvText("");
        fetchLinks();
      } else {
        toast.error(data.error || "Bulk creation failed");
      }
    } catch {
      toast.error("Failed to connect to bulk creation service");
    } finally {
      setBulkLoading(false);
    }
  };

  const host = origin;

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div className="min-w-0">
          <h1 className="font-display text-xl sm:text-2xl lg:text-3xl font-black text-ink tracking-tight">
            Links Management
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Manage, inspect, edit, and organize all your active short URLs.
          </p>
        </div>

        {isPro && (
        <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
          <Button
            variant="secondary"
            size="sm"
            onClick={handleExportCsv}
            className="gap-1.5 font-bold text-xs flex-1 sm:flex-none min-w-0"
          >
            <Download className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Export CSV</span>
          </Button>

          <Button
            variant="primary"
            size="sm"
            onClick={handleProBulkClick}
            className="gap-1.5 font-bold text-xs flex-1 sm:flex-none min-w-0"
          >
            <Upload className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Bulk CSV</span>
          </Button>
        </div>
        )}
      </div>

      {/* Filter and Search Bar + Links Table (hidden while first load) */}
      {loading && links.length === 0 ? (
        <LinksSkeleton />
      ) : (
        <>
      <Card>
        <CardContent className="p-3 sm:p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <div className="relative w-full sm:w-80 sm:min-w-0">
            <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              placeholder="Search by code, title, or destination..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="pl-9 h-10 text-xs sm:text-sm"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto sm:shrink-0">
            <div className="relative flex-1 sm:flex-none">
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                aria-label="Filter links by status"
                className="w-full h-10 pl-3 pr-9 text-xs font-semibold rounded-xl border border-border bg-white text-ink focus:outline-none focus:ring-2 focus:ring-lime-brand appearance-none"
              >
                <option value="all">All Statuses</option>
                <option value="active">Active Only</option>
                <option value="expired">Expired Only</option>
                <option value="disabled">Disabled Only</option>
              </select>
              <ChevronDown className="w-4 h-4 text-muted-foreground absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            <Button
              variant="ghost"
              size="icon"
              onClick={fetchLinks}
              title="Refresh links"
              className="h-10 w-10 shrink-0 text-muted-foreground hover:text-ink"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Links Table */}
      <Card className="overflow-hidden">
        <CardContent className="p-0">
          {loading && links.length === 0 ? (
            <LinksSkeleton />
          ) : links.length > 0 ? (
            <div className="w-full">
            <table className="w-full text-left text-sm table-fixed">
              <thead className="bg-canvas border-b border-border text-xs uppercase font-bold text-muted-foreground">
                <tr>
                  <th className="py-3.5 pl-3 pr-1 sm:px-6 w-auto">Short Link</th>
                  <th className="py-3.5 px-3 sm:px-6 hidden md:table-cell md:w-[30%] lg:w-[34%]">Destination</th>
                  <th className="py-3.5 px-1 sm:px-4 text-center w-[46px] sm:w-[80px]">Clicks</th>
                  <th className="py-3.5 px-1 sm:px-4 w-[76px] sm:w-[110px] hidden sm:table-cell">Status</th>
                  <th className="py-3.5 pl-1 pr-2 sm:px-4 text-right w-[74px] sm:w-[104px]">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {links.map((link) => {
                  const fullShortUrl = `${host}/${link.shortCode}`;
                  return (
                    <tr
                      key={link._id}
                      className="hover:bg-canvas/50 transition-colors group"
                    >
                      <td className="py-4 pl-3 pr-1 sm:px-6 align-middle">
                        <div className="flex items-center gap-2 min-w-0">
                          <Link
                            href={`/app/links/${link._id}`}
                            className="font-mono font-bold text-xs sm:text-sm text-ink hover:underline truncate"
                          >
                            /{link.shortCode}
                          </Link>
                          <a
                            href={fullShortUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="shrink-0 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity text-muted-foreground hover:text-ink"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </div>
                        {link.title && (
                          <div className="text-[11px] sm:text-xs text-muted-foreground truncate mt-0.5">
                            {link.title}
                          </div>
                        )}
                      </td>

                      <td className="py-4 px-3 sm:px-6 text-xs text-muted-foreground hidden md:table-cell">
                        <p className="truncate" title={link.destinationUrl}>
                          {link.destinationUrl}
                        </p>
                      </td>

                      <td className="py-4 px-1 sm:px-4 font-display font-extrabold text-ink text-center align-middle tabular-nums">
                        {link.clicks || 0}
                      </td>

                      <td className="py-4 px-1 sm:px-4 align-middle hidden sm:table-cell">
                        <Badge
                          variant={
                            link.status === "active"
                              ? "success"
                              : link.status === "expired"
                              ? "warning"
                              : "destructive"
                          }
                          className="capitalize text-[10px] sm:text-[11px] font-bold whitespace-nowrap"
                        >
                          {link.status || "active"}
                        </Badge>
                      </td>

                      <td className="py-4 pl-1 pr-2 sm:px-4 text-right align-middle">
                        <div className="flex items-center justify-end gap-1 sm:gap-1.5">
                          <CopyButton value={fullShortUrl} size="icon" className="h-8 w-8 shrink-0 hidden sm:inline-flex" />

                          <DropdownMenu modal={false}>
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 shrink-0 text-muted-foreground hover:text-ink"
                              >
                                <MoreVertical className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-48">
                              <DropdownMenuItem asChild>
                                <Link
                                  href={`/app/links/${link._id}`}
                                  className="flex items-center gap-2"
                                >
                                  <BarChart3 className="w-4 h-4" />
                                  <span>View Analytics</span>
                                </Link>
                              </DropdownMenuItem>

                              <DropdownMenuItem
                                onClick={() => {
                                  setActiveQrLink(link);
                                  setQrModalOpen(true);
                                }}
                                className="flex items-center gap-2"
                              >
                                <QrCode className="w-4 h-4" />
                                <span>Download QR</span>
                              </DropdownMenuItem>

                              <DropdownMenuItem
                                onClick={() => {
                                  setLinkToEdit(link);
                                  setEditDestination(link.destinationUrl);
                                  setEditTitle(link.title || "");
                                  setEditModalOpen(true);
                                }}
                                className="flex items-center gap-2"
                              >
                                <Edit2 className="w-4 h-4" />
                                <span>Edit Destination</span>
                              </DropdownMenuItem>

                              <DropdownMenuSeparator className="bg-ink" />

                              <DropdownMenuItem
                                onClick={() => {
                                  setLinkToDelete(link);
                                  setDeleteModalOpen(true);
                                }}
                                className="flex items-center gap-2 text-red-600 focus:text-red-700"
                              >
                                <Trash2 className="w-4 h-4" />
                                <span>Delete Link</span>
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            </div>
          ) : (
            <div className="p-10 sm:p-16 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-canvas-subtle flex items-center justify-center mx-auto text-muted-foreground">
                <Search className="w-6 h-6" />
              </div>
              <p className="text-base font-bold text-ink">No matching links found</p>
              <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                Try refining your search terms or create a new link with the Create Link button.
              </p>
            </div>
          )}

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="p-3 sm:p-4 border-t border-border flex flex-col xs:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
              <span className="text-center xs:text-left leading-relaxed">
                Page {page} of {totalPages}
                <span className="hidden xs:inline"> ({totalCount} total links)</span>
              </span>
              <div className="flex gap-2 w-full xs:w-auto">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="flex-1 xs:flex-none"
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="flex-1 xs:flex-none"
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
        </>
      )}

      {/* Delete Confirmation Modal */}
      <Dialog
        open={deleteModalOpen}
        onOpenChange={(next) => {
          if (deleting && !next) return;
          setDeleteModalOpen(next);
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
            <strong className="text-ink font-mono">/{linkToDelete?.shortCode}</strong>? Anyone clicking this short link will receive a 404 error, and its associated click history will be purged.
          </p>
          <DialogFooter className="flex-col-reverse sm:flex-row gap-2 sm:gap-2">
            <Button
              variant="outline"
              onClick={() => setDeleteModalOpen(false)}
              disabled={deleting}
              className="w-full sm:w-auto"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={deleting}
              isLoading={deleting}
              className="font-bold w-full sm:w-auto"
            >
              Yes, Delete Permanently
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Link Modal */}
      <Dialog
        open={editModalOpen}
        onOpenChange={(next) => {
          if (editSaving && !next) return;
          setEditModalOpen(next);
        }}
      >
        <DialogContent className="max-w-md w-[calc(100vw-1.5rem)] sm:w-full">
          <DialogHeader>
            <DialogTitle className="pr-8 break-all">Edit Link /{linkToEdit?.shortCode}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleEditSubmit} className="space-y-4 pt-2">
            <div>
              <label className="block text-xs font-bold text-ink uppercase tracking-wider mb-1">
                Destination URL
              </label>
              <Input
                type="url"
                required
                value={editDestination}
                onChange={(e) => setEditDestination(e.target.value)}
                disabled={editSaving}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-ink uppercase tracking-wider mb-1">
                Link Title (Optional)
              </label>
              <Input
                type="text"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                disabled={editSaving}
              />
            </div>
          <DialogFooter className="flex-col-reverse sm:flex-row gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditModalOpen(false)}
                disabled={editSaving}
                className="w-full sm:w-auto"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                className="font-bold w-full sm:w-auto"
                disabled={editSaving}
                isLoading={editSaving}
              >
                Save Changes
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* QR Code Preview Modal */}
      <Dialog open={qrModalOpen} onOpenChange={setQrModalOpen}>
        <DialogContent className="max-w-sm w-[calc(100vw-1.5rem)] sm:w-full text-center">
          <DialogHeader>
            <DialogTitle className="text-center">
              QR Code: /{activeQrLink?.shortCode}
            </DialogTitle>
          </DialogHeader>
          <div className="py-4 flex flex-col items-center">
            <div className="p-3 sm:p-4 bg-white rounded-2xl border border-border shadow-sm">
              <QRCodeSVG
                id="link-table-qr"
                value={`${host}/${activeQrLink?.shortCode}`}
                size={180}
                level="H"
                className="w-[150px] h-[150px] sm:w-[180px] sm:h-[180px]"
              />
            </div>
            <p className="text-xs text-muted-foreground mt-3 break-all max-w-full">
              {host}/{activeQrLink?.shortCode}
            </p>
          </div>
          <DialogFooter className="flex-col sm:flex-row sm:justify-center gap-2">
            <Button
              variant="outline"
              className="font-bold gap-2"
              onClick={() => {
                const svg = document.getElementById("link-table-qr");
                if (!svg) return;
                const svgData = new XMLSerializer().serializeToString(svg);
                const blob = new Blob([svgData], { type: "image/svg+xml;charset=utf-8" });
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = `qr-${activeQrLink?.shortCode}.svg`;
                a.click();
                URL.revokeObjectURL(url);
                toast.success("QR Code downloaded as SVG");
              }}
            >
              <Download className="w-4 h-4" /> Download SVG
            </Button>

            <Button
              variant="primary"
              className="font-bold gap-2"
              onClick={() => {
                const svg = document.getElementById("link-table-qr");
                if (!svg) return;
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
                    a.download = `qr-${activeQrLink?.shortCode}.png`;
                    a.href = png;
                    a.click();
                  }
                };
                img.src = "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(svgData)));
                toast.success("QR Code downloaded as PNG");
              }}
            >
              <Download className="w-4 h-4" /> Download PNG
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Bulk CSV Modal */}
      <Dialog
        open={bulkModalOpen}
        onOpenChange={(next) => {
          if (bulkLoading && !next) return;
          setBulkModalOpen(next);
        }}
      >
        <DialogContent className="max-w-lg w-[calc(100vw-1.5rem)] sm:w-full">
          <DialogHeader>
            <DialogTitle>Bulk URL Shortening (Pro Feature)</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleBulkSubmit} className="space-y-4 pt-2">
            <p className="text-xs text-muted-foreground">
              Paste one URL per line (optionally comma-separated with a title):
            </p>
            <textarea
              required
              rows={6}
              value={bulkCsvText}
              onChange={(e) => setBulkCsvText(e.target.value)}
              placeholder="https://example.com/page1, Launch Page 1&#10;https://example.com/page2, Product Page 2"
              disabled={bulkLoading}
              className="w-full p-3 font-mono text-xs rounded-xl border border-border bg-canvas focus:outline-none focus:ring-2 focus:ring-lime-brand disabled:cursor-not-allowed disabled:opacity-60"
            />
            <DialogFooter className="flex-col-reverse sm:flex-row gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setBulkModalOpen(false)}
                disabled={bulkLoading}
                className="w-full sm:w-auto"
              >
                Cancel
              </Button>
              <Button type="submit" variant="primary" isLoading={bulkLoading} className="font-bold w-full sm:w-auto">
                Process Bulk Links
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Upgrade actions redirect to billing */}
    </div>
  );
}
