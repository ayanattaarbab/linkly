import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { getUserPlan } from "@/lib/plans/enforcement";
import { createLink } from "@/lib/links/service";
import { isValidUrl } from "@/lib/utils";

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const plan = await getUserPlan(session.user.id);
    if (plan !== "pro") {
      return NextResponse.json(
        {
          error:
            "Bulk link creation is exclusive to the Linkly Pro plan. Upgrade to process multiple URLs simultaneously.",
        },
        { status: 403 }
      );
    }

    const json = await req.json();
    const rows = json.urls as Array<{ url: string; customSlug?: string; title?: string }>;

    if (!Array.isArray(rows) || rows.length === 0) {
      return NextResponse.json({ error: "No URLs provided" }, { status: 400 });
    }

    if (rows.length > 100) {
      return NextResponse.json(
        { error: "Batch limit is 100 URLs per bulk request" },
        { status: 400 }
      );
    }

    const results: Array<{
      originalUrl: string;
      shortUrl?: string;
      shortCode?: string;
      error?: string;
      status: "success" | "error";
    }> = [];

    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

    for (const item of rows) {
      const url = item.url?.trim();
      if (!url || !isValidUrl(url)) {
        results.push({ originalUrl: url || "", error: "Invalid URL", status: "error" });
        continue;
      }

      try {
        const link = await createLink({
          destinationUrl: url,
          customSlug: item.customSlug,
          title: item.title,
          userId: session.user.id,
        });

        results.push({
          originalUrl: url,
          shortCode: link.shortCode,
          shortUrl: `${baseUrl}/${link.shortCode}`,
          status: "success",
        });
      } catch (err) {
        results.push({
          originalUrl: url,
          error: (err as Error).message || "Creation failed",
          status: "error",
        });
      }
    }

    return NextResponse.json({ results });
  } catch (error) {
    console.error("Bulk create error:", error);
    return NextResponse.json({ error: "Failed to process bulk links" }, { status: 500 });
  }
}
