import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { createLinkSchema } from "@/lib/validations/link";
import { createLink } from "@/lib/links/service";
import { getDatabase } from "@/lib/db/mongodb";
import { ObjectId } from "mongodb";
import { rateLimit } from "@/lib/security/rate-limit";
import { hashIp } from "@/lib/security/hash";

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search")?.trim() || "";
    const status = searchParams.get("status") || "all";
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") || "10", 10)));
    const skip = (page - 1) * limit;

    const db = await getDatabase();
    const query: Record<string, unknown> = {
      userId: new ObjectId(session.user.id),
    };

    if (status !== "all") {
      query.status = status;
    }

    if (search) {
      query.$or = [
        { shortCode: { $regex: search, $options: "i" } },
        { destinationUrl: { $regex: search, $options: "i" } },
        { title: { $regex: search, $options: "i" } },
      ];
    }

    const totalCount = await db.collection("links").countDocuments(query);
    const links = await db
      .collection("links")
      .find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .toArray();

    return NextResponse.json({
      links,
      pagination: {
        page,
        limit,
        totalCount,
        totalPages: Math.ceil(totalCount / limit),
      },
    });
  } catch (error) {
    console.error("GET /api/links error:", error);
    return NextResponse.json({ error: "Failed to fetch links" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    const json = await req.json();
    const parsed = createLinkSchema.safeParse(json);

    if (!parsed.success) {
      const firstIssue = parsed.error.issues?.[0];
      return NextResponse.json(
        { error: firstIssue?.message || "Invalid input" },
        { status: 400 }
      );
    }

    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
    const ipHash = hashIp(ip);

    // Guest rate limiting (max 10 links per hour for unauthenticated users)
    if (!session?.user?.id) {
      const guestLimit = await rateLimit(`guest:create:${ipHash}`, 10, 3600);
      if (!guestLimit.success) {
        return NextResponse.json(
          {
            error:
              "Guest rate limit reached (10 links/hour). Please sign in to create more links without restriction.",
          },
          { status: 429 }
        );
      }
    }

    const created = await createLink({
      ...parsed.data,
      userId: session?.user?.id || null,
      guestIpHash: session?.user?.id ? undefined : ipHash,
    });

    return NextResponse.json({ link: created }, { status: 201 });
  } catch (error) {
    console.error("POST /api/links error:", error);
    return NextResponse.json(
      { error: (error as Error).message || "Failed to create short link" },
      { status: 400 }
    );
  }
}
