import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { getUserPlan } from "@/lib/plans/enforcement";
import { getDatabase } from "@/lib/db/mongodb";
import { ObjectId } from "mongodb";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const plan = await getUserPlan(session.user.id);
    if (plan !== "pro") {
      return NextResponse.json(
        { error: "CSV data export is a Pro feature. Upgrade to export your data." },
        { status: 403 }
      );
    }

    const db = await getDatabase();
    const links = await db
      .collection("links")
      .find({ userId: new ObjectId(session.user.id) })
      .sort({ createdAt: -1 })
      .toArray();

    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

    // Build CSV
    const headers = [
      "Short Code",
      "Short URL",
      "Destination URL",
      "Title",
      "Clicks",
      "Status",
      "Created At",
      "Expires At",
    ];

    const rows = links.map((link) => [
      `"${link.shortCode}"`,
      `"${baseUrl}/${link.shortCode}"`,
      `"${(link.destinationUrl || "").replace(/"/g, '""')}"`,
      `"${(link.title || "").replace(/"/g, '""')}"`,
      link.clicks || 0,
      `"${link.status || "active"}"`,
      `"${new Date(link.createdAt).toISOString()}"`,
      `"${link.expiresAt ? new Date(link.expiresAt).toISOString() : ""}"`,
    ]);

    const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");

    return new NextResponse(csvContent, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="linkly_links_export_${Date.now()}.csv"`,
      },
    });
  } catch (error) {
    console.error("Export error:", error);
    return NextResponse.json({ error: "Export failed" }, { status: 500 });
  }
}
