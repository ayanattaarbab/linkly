import { getDatabase } from "@/lib/db/mongodb";
import { ClickEventDoc } from "@/types";
import { ObjectId } from "mongodb";

export interface RecordClickInput {
  linkId: ObjectId | string;
  userId?: ObjectId | string | null;
  userAgent?: string | null;
  referrer?: string | null;
  countryCode?: string | null;
  city?: string | null;
}

export function parseUserAgent(uaString = ""): {
  deviceCategory: "desktop" | "mobile" | "tablet" | "bot" | "other";
  browserFamily: string;
  operatingSystemFamily: string;
  isBot: boolean;
} {
  const ua = uaString.toLowerCase();

  // 1. Detect bots
  const isBot =
    ua.includes("bot") ||
    ua.includes("crawler") ||
    ua.includes("spider") ||
    ua.includes("crawling") ||
    ua.includes("curl") ||
    ua.includes("wget") ||
    ua.includes("python-requests") ||
    ua.includes("googlebot") ||
    ua.includes("bingbot") ||
    ua.includes("twitterbot") ||
    ua.includes("facebookexternalhit");

  if (isBot) {
    return {
      deviceCategory: "bot",
      browserFamily: "Bot / Crawler",
      operatingSystemFamily: "Automated",
      isBot: true,
    };
  }

  // 2. Device Category
  let deviceCategory: "desktop" | "mobile" | "tablet" | "other" = "desktop";
  if (ua.includes("ipad") || ua.includes("tablet") || ua.includes("kindle")) {
    deviceCategory = "tablet";
  } else if (ua.includes("mobile") || ua.includes("iphone") || ua.includes("android")) {
    deviceCategory = "mobile";
  }

  // 3. Browser Family
  let browserFamily = "Other";
  if (ua.includes("edg/")) browserFamily = "Microsoft Edge";
  else if (ua.includes("chrome") && !ua.includes("chromium")) browserFamily = "Google Chrome";
  else if (ua.includes("safari") && !ua.includes("chrome")) browserFamily = "Apple Safari";
  else if (ua.includes("firefox")) browserFamily = "Mozilla Firefox";
  else if (ua.includes("opera") || ua.includes("opr/")) browserFamily = "Opera";

  // 4. Operating System Family
  let operatingSystemFamily = "Other";
  if (ua.includes("win")) operatingSystemFamily = "Windows";
  else if (ua.includes("macintosh") || ua.includes("mac os")) operatingSystemFamily = "macOS";
  else if (ua.includes("android")) operatingSystemFamily = "Android";
  else if (ua.includes("iphone") || ua.includes("ipad") || ua.includes("ios")) operatingSystemFamily = "iOS";
  else if (ua.includes("linux")) operatingSystemFamily = "Linux";

  return { deviceCategory, browserFamily, operatingSystemFamily, isBot };
}

export function extractReferrerDomain(referrerUrl?: string | null): string {
  if (!referrerUrl) return "Direct";
  try {
    const url = new URL(referrerUrl);
    return url.hostname.replace(/^www\./, "");
  } catch {
    return "Direct";
  }
}

export async function recordClickEvent(input: RecordClickInput): Promise<void> {
  try {
    const { deviceCategory, browserFamily, operatingSystemFamily, isBot } = parseUserAgent(
      input.userAgent || ""
    );

    const referrerDomain = extractReferrerDomain(input.referrer);

    const db = await getDatabase();

    const linkObjectId =
      typeof input.linkId === "string" ? new ObjectId(input.linkId) : input.linkId;
    const userObjectId =
      typeof input.userId === "string"
        ? new ObjectId(input.userId)
        : input.userId || null;

    // 1. Atomically increment link click counter
    await db.collection("links").updateOne(
      { _id: linkObjectId },
      {
        $inc: { clicks: 1 },
        $set: { updatedAt: new Date() },
      }
    );

    // 2. Insert analytical click event
    const event: ClickEventDoc = {
      linkId: linkObjectId,
      userId: userObjectId,
      timestamp: new Date(),
      countryCode: input.countryCode?.toUpperCase() || "UNKNOWN",
      countryName: input.countryCode ? getCountryName(input.countryCode) : "Unknown",
      city: input.city || undefined,
      referrerDomain,
      deviceCategory,
      browserFamily,
      operatingSystemFamily,
      isBot,
    };

    await db.collection("clickEvents").insertOne(event);
  } catch (err) {
    console.error("Error recording click event:", err);
  }
}

function getCountryName(code: string): string {
  const map: Record<string, string> = {
    PK: "Pakistan",
    US: "United States",
    GB: "United Kingdom",
    CA: "Canada",
    AE: "United Arab Emirates",
    SA: "Saudi Arabia",
    DE: "Germany",
    FR: "France",
    IN: "India",
    AU: "Australia",
  };
  return map[code.toUpperCase()] || code.toUpperCase();
}

export async function getAggregatedAnalytics({
  userId,
  linkId,
  days = 30,
}: {
  userId?: string | ObjectId;
  linkId?: string | ObjectId;
  days?: number;
}) {
  const db = await getDatabase();
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  const matchFilter: Record<string, unknown> = {
    timestamp: { $gte: startDate },
    isBot: { $ne: true }, // Filter out automated bots
  };

  if (linkId) {
    matchFilter.linkId = typeof linkId === "string" ? new ObjectId(linkId) : linkId;
  } else if (userId) {
    matchFilter.userId = typeof userId === "string" ? new ObjectId(userId) : userId;
  }

  // 1. Total Clicks & estimated unique visitors
  const totalClicksPromise = db.collection("clickEvents").countDocuments(matchFilter);

  // 2. Clicks over time (grouped by YYYY-MM-DD)
  const clicksOverTimePromise = db
    .collection("clickEvents")
    .aggregate([
      { $match: matchFilter },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$timestamp" } },
          clicks: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ])
    .toArray();

  // 3. Top Countries
  const topCountriesPromise = db
    .collection("clickEvents")
    .aggregate([
      { $match: matchFilter },
      {
        $group: {
          _id: "$countryName",
          code: { $first: "$countryCode" },
          clicks: { $sum: 1 },
        },
      },
      { $sort: { clicks: -1 } },
      { $limit: 8 },
    ])
    .toArray();

  // 4. Device Categories
  const devicesPromise = db
    .collection("clickEvents")
    .aggregate([
      { $match: matchFilter },
      {
        $group: {
          _id: "$deviceCategory",
          clicks: { $sum: 1 },
        },
      },
      { $sort: { clicks: -1 } },
    ])
    .toArray();

  // 5. Browser Breakdown
  const browsersPromise = db
    .collection("clickEvents")
    .aggregate([
      { $match: matchFilter },
      {
        $group: {
          _id: "$browserFamily",
          clicks: { $sum: 1 },
        },
      },
      { $sort: { clicks: -1 } },
      { $limit: 6 },
    ])
    .toArray();

  // 6. Referrer Breakdown
  const referrersPromise = db
    .collection("clickEvents")
    .aggregate([
      { $match: matchFilter },
      {
        $group: {
          _id: "$referrerDomain",
          clicks: { $sum: 1 },
        },
      },
      { $sort: { clicks: -1 } },
      { $limit: 8 },
    ])
    .toArray();

  const [totalClicks, clicksOverTime, topCountries, devices, browsers, referrers] =
    await Promise.all([
      totalClicksPromise,
      clicksOverTimePromise,
      topCountriesPromise,
      devicesPromise,
      browsersPromise,
      referrersPromise,
    ]);

  return {
    totalClicks,
    clicksOverTime: clicksOverTime.map((d) => ({ date: d._id, clicks: d.clicks })),
    topCountries: topCountries.map((c) => ({
      country: c._id || "Unknown",
      code: c.code || "UN",
      clicks: c.clicks,
    })),
    devices: devices.map((dev) => ({ device: dev._id || "Desktop", clicks: dev.clicks })),
    browsers: browsers.map((b) => ({ browser: b._id || "Other", clicks: b.clicks })),
    referrers: referrers.map((r) => ({ referrer: r._id || "Direct", clicks: r.clicks })),
  };
}
