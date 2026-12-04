import { NextRequest, NextResponse } from "next/server";
import { getDatabase } from "@/lib/db/mongodb";
import { AbuseReportDoc } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const json = await req.json();
    const shortCode = (json.shortCode || "").trim();
    const reason = (json.reason || "").trim();
    const reportedUrl = (json.reportedUrl || "").trim();

    if (!shortCode || !reason) {
      return NextResponse.json(
        { error: "Short code and report reason are required" },
        { status: 400 }
      );
    }

    const db = await getDatabase();
    const link = await db.collection("links").findOne({ shortCode });

    const report: AbuseReportDoc = {
      linkId: link?._id,
      shortCode,
      reportedUrl: reportedUrl || link?.destinationUrl || "",
      reason,
      status: "pending",
      createdAt: new Date(),
    };

    await db.collection("abuseReports").insertOne(report);

    return NextResponse.json({
      success: true,
      message: "Report received. Our moderation team will investigate this URL.",
    });
  } catch (error) {
    console.error("Report abuse error:", error);
    return NextResponse.json({ error: "Failed to submit abuse report" }, { status: 500 });
  }
}
