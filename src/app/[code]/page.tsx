import { notFound, redirect } from "next/navigation";
import { getLinkByShortCode } from "@/lib/links/service";
import { recordClickEvent } from "@/lib/links/analytics";
import { headers } from "next/headers";
import { RESERVED_SLUGS } from "@/config/plans";
import Link from "next/link";
import { LinklyLogo } from "@/components/brand/logo";
import { AlertCircle, Clock, ShieldAlert, ArrowLeft } from "lucide-react";

interface ShortCodePageProps {
  params: Promise<{ code: string }>;
}

export default async function ShortCodeRedirectPage({ params }: ShortCodePageProps) {
  const { code } = await params;

  // Reserved paths shouldn't be handled here
  if (RESERVED_SLUGS.has(code.toLowerCase())) {
    notFound();
  }

  const link = await getLinkByShortCode(code);

  // If link not found in database
  if (!link) {
    return (
      <div className="min-h-screen bg-canvas flex flex-col items-center justify-center p-6 text-center">
        <div className="max-w-md w-full bg-white rounded-2xl border border-border p-8 shadow-sm">
          <div className="w-12 h-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h1 className="font-display text-2xl font-bold text-ink mb-2">Link Not Found</h1>
          <p className="text-muted-foreground text-sm mb-6">
            The short link <code className="bg-canvas-subtle px-1.5 py-0.5 rounded font-mono text-ink">/{code}</code> does not exist or may have been deleted by its owner.
          </p>
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 bg-ink text-white font-medium rounded-xl hover:bg-ink/90 transition-colors text-sm"
          >
            <ArrowLeft className="w-4 h-4" /> Go to Linkly Homepage
          </Link>
        </div>
        <div className="mt-8">
          <LinklyLogo size="sm" />
        </div>
      </div>
    );
  }

  // If link has expired
  if (link.status === "expired") {
    return (
      <div className="min-h-screen bg-canvas flex flex-col items-center justify-center p-6 text-center">
        <div className="max-w-md w-full bg-white rounded-2xl border border-border p-8 shadow-sm">
          <div className="w-12 h-12 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center mx-auto mb-4">
            <Clock className="w-6 h-6" />
          </div>
          <h1 className="font-display text-2xl font-bold text-ink mb-2">Link Has Expired</h1>
          <p className="text-muted-foreground text-sm mb-6">
            This short link reached its expiration date and is no longer active.
          </p>
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 bg-ink text-white font-medium rounded-xl hover:bg-ink/90 transition-colors text-sm"
          >
            Create Your Own Short Link
          </Link>
        </div>
        <div className="mt-8">
          <LinklyLogo size="sm" />
        </div>
      </div>
    );
  }

  // If link is disabled for moderation or abuse
  if (link.status === "disabled") {
    return (
      <div className="min-h-screen bg-canvas flex flex-col items-center justify-center p-6 text-center">
        <div className="max-w-md w-full bg-white rounded-2xl border border-border p-8 shadow-sm">
          <div className="w-12 h-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto mb-4">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h1 className="font-display text-2xl font-bold text-ink mb-2">Link Disabled</h1>
          <p className="text-muted-foreground text-sm mb-6">
            This link has been temporarily disabled due to safety or policy violations.
          </p>
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 bg-ink text-white font-medium rounded-xl hover:bg-ink/90 transition-colors text-sm"
          >
            Back to Safety
          </Link>
        </div>
        <div className="mt-8">
          <LinklyLogo size="sm" />
        </div>
      </div>
    );
  }

  // Record click asynchronously (without blocking user redirect)
  const headerList = await headers();
  const userAgent = headerList.get("user-agent") || "";
  const referrer = headerList.get("referer") || null;
  const countryCode =
    headerList.get("cf-ipcountry") ||
    headerList.get("x-vercel-ip-country") ||
    headerList.get("x-country-code") ||
    null;
  const city = headerList.get("x-vercel-ip-city") || null;

  recordClickEvent({
    linkId: link._id!,
    userId: link.userId || null,
    userAgent,
    referrer,
    countryCode,
    city,
  }).catch((err) => console.error("Redirect click tracking error:", err));

  // Temporary redirect (HTTP 307)
  redirect(link.destinationUrl);
}
