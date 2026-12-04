import { getDatabase } from "@/lib/db/mongodb";

interface RateLimitResult {
  success: boolean;
  limit: number;
  remaining: number;
  reset: number;
}

// In-memory fallback for high-frequency or local development
const memoryStore = new Map<string, { count: number; resetAt: number }>();

export async function rateLimit(
  identifier: string,
  limit = 10,
  windowSeconds = 60
): Promise<RateLimitResult> {
  const now = Date.now();
  const resetAt = now + windowSeconds * 1000;

  try {
    const db = await getDatabase();
    const rateLimits = db.collection("rateLimits");

    // Atomically increment with TTL
    const record = await rateLimits.findOneAndUpdate(
      { key: identifier },
      {
        $inc: { count: 1 },
        $setOnInsert: { createdAt: new Date(), expiresAt: new Date(resetAt) },
      },
      { upsert: true, returnDocument: "after" }
    );

    const count = record?.count || 1;
    const remaining = Math.max(0, limit - count);

    return {
      success: count <= limit,
      limit,
      remaining,
      reset: resetAt,
    };
  } catch {
    // Graceful fallback to memory store if DB is momentarily unavailable
    const entry = memoryStore.get(identifier);
    if (!entry || entry.resetAt <= now) {
      memoryStore.set(identifier, { count: 1, resetAt });
      return { success: true, limit, remaining: limit - 1, reset: resetAt };
    }

    entry.count += 1;
    const remaining = Math.max(0, limit - entry.count);
    return {
      success: entry.count <= limit,
      limit,
      remaining,
      reset: entry.resetAt,
    };
  }
}
