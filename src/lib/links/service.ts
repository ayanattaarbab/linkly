import { getDatabase } from "@/lib/db/mongodb";
import { LinkDoc, LinkStatus } from "@/types";
import { ObjectId } from "mongodb";
import { generateCollisionResistantCode } from "@/lib/security/hash";
import { RESERVED_SLUGS } from "@/config/plans";
import { assertCanCreateLink } from "@/lib/plans/enforcement";

export interface CreateLinkInput {
  destinationUrl: string;
  customSlug?: string;
  title?: string;
  description?: string;
  tags?: string[];
  expiresAt?: string | Date | null;
  userId?: string | null;
  guestIpHash?: string;
  utm?: {
    source?: string;
    medium?: string;
    campaign?: string;
    term?: string;
    content?: string;
  };
}

export async function isSlugAvailable(slug: string): Promise<boolean> {
  const cleanSlug = slug.trim().toLowerCase();
  if (RESERVED_SLUGS.has(cleanSlug)) return false;

  const db = await getDatabase();
  const existing = await db.collection("links").findOne({
    shortCode: { $regex: new RegExp(`^${cleanSlug}$`, "i") },
  });

  return !existing;
}

export async function generateUniqueShortCode(maxRetries = 5): Promise<string> {
  const db = await getDatabase();
  const links = db.collection("links");

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    const code = generateCollisionResistantCode(6 + Math.floor(attempt / 2));
    if (RESERVED_SLUGS.has(code.toLowerCase())) continue;

    const existing = await links.findOne({ shortCode: { $regex: new RegExp(`^${code}$`, "i") } });
    if (!existing) {
      return code;
    }
  }

  // Fallback with longer code
  return generateCollisionResistantCode(8);
}

export function buildFinalDestinationUrl(
  rawUrl: string,
  utm?: { source?: string; medium?: string; campaign?: string; term?: string; content?: string }
): string {
  try {
    const url = new URL(rawUrl);
    if (utm) {
      if (utm.source) url.searchParams.set("utm_source", utm.source);
      if (utm.medium) url.searchParams.set("utm_medium", utm.medium);
      if (utm.campaign) url.searchParams.set("utm_campaign", utm.campaign);
      if (utm.term) url.searchParams.set("utm_term", utm.term);
      if (utm.content) url.searchParams.set("utm_content", utm.content);
    }
    return url.toString();
  } catch {
    return rawUrl;
  }
}

export function isSuspiciousLink(input: { destinationUrl?: string; customSlug?: string; title?: string; description?: string }): boolean {
  const suspiciousText = [
    input.destinationUrl || "",
    input.customSlug || "",
    input.title || "",
    input.description || "",
  ]
    .join(" ")
    .toLowerCase();

  const blockedWords = [
    "casino",
    "gamble",
    "bet",
    "porn",
    "sex",
    "adult",
    "scam",
    "phish",
    "hack",
    "malware",
    "bitcoin",
    "crypto scam",
    "free money",
    "lottery",
    "loan scam",
    "ransomware",
  ];

  return blockedWords.some((word) => suspiciousText.includes(word));
}

export async function createLink(input: CreateLinkInput): Promise<LinkDoc> {
  const db = await getDatabase();
  const links = db.collection<LinkDoc>("links");

  const suspicious = isSuspiciousLink({
    destinationUrl: input.destinationUrl,
    customSlug: input.customSlug,
    title: input.title,
    description: input.description,
  });

  // Plan verification if user is logged in
  if (input.userId) {
    await assertCanCreateLink(input.userId);
  }

  let shortCode: string;

  if (input.customSlug && input.customSlug.trim().length > 0) {
    const slug = input.customSlug.trim();
    if (RESERVED_SLUGS.has(slug.toLowerCase())) {
      throw new Error(`The alias "${slug}" is reserved for system routes.`);
    }

    const available = await isSlugAvailable(slug);
    if (!available) {
      throw new Error(`The custom alias "${slug}" is already in use.`);
    }
    shortCode = slug;
  } else {
    shortCode = await generateUniqueShortCode();
  }

  const finalDestination = buildFinalDestinationUrl(input.destinationUrl, input.utm);

  // If guest, automatically expire in 30 days unless specified
  let expiry: Date | null = null;
  if (input.expiresAt) {
    expiry = new Date(input.expiresAt);
  } else if (!input.userId) {
    expiry = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days for guests
  }

  const linkDoc: LinkDoc = {
    userId: input.userId ? new ObjectId(input.userId) : null,
    guestIpHash: input.guestIpHash,
    destinationUrl: finalDestination,
    shortCode,
    title: input.title || "",
    description: input.description || "",
    tags: input.tags || [],
    status: suspicious ? "disabled" : "active",
    clicks: 0,
    expiresAt: expiry,
    createdAt: new Date(),
    updatedAt: new Date(),
    utm: input.utm,
  };

  const result = await links.insertOne(linkDoc);
  return { ...linkDoc, _id: result.insertedId };
}

export async function getLinkByShortCode(shortCode: string): Promise<LinkDoc | null> {
  const db = await getDatabase();
  const link = await db.collection<LinkDoc>("links").findOne({
    shortCode: { $regex: new RegExp(`^${shortCode}$`, "i") },
  });

  if (!link) return null;

  // Check expiration
  if (link.expiresAt && new Date(link.expiresAt) < new Date()) {
    if (link.status === "active") {
      await db.collection("links").updateOne(
        { _id: link._id },
        { $set: { status: "expired", updatedAt: new Date() } }
      );
      link.status = "expired";
    }
  }

  return link;
}

export async function getLinkById(id: string, userId?: string): Promise<LinkDoc | null> {
  try {
    const db = await getDatabase();
    const query: Record<string, unknown> = { _id: new ObjectId(id) };
    if (userId) {
      query.userId = new ObjectId(userId);
    }
    return await db.collection<LinkDoc>("links").findOne(query);
  } catch {
    return null;
  }
}

export async function updateLink(
  id: string,
  userId: string,
  data: Partial<CreateLinkInput> & { status?: LinkStatus }
): Promise<LinkDoc | null> {
  const db = await getDatabase();
  const links = db.collection<LinkDoc>("links");

  const updateFields: Partial<LinkDoc> = {
    updatedAt: new Date(),
  };

  if (data.destinationUrl) {
    updateFields.destinationUrl = buildFinalDestinationUrl(data.destinationUrl, data.utm);
  }
  if (data.title !== undefined) updateFields.title = data.title;
  if (data.description !== undefined) updateFields.description = data.description;
  if (data.tags !== undefined) updateFields.tags = data.tags;
  if (data.status !== undefined) updateFields.status = data.status;
  if (data.expiresAt !== undefined) {
    updateFields.expiresAt = data.expiresAt ? new Date(data.expiresAt) : null;
  }

  const result = await links.findOneAndUpdate(
    { _id: new ObjectId(id), userId: new ObjectId(userId) },
    { $set: updateFields },
    { returnDocument: "after" }
  );

  return result;
}

export async function deleteLink(id: string, userId: string): Promise<boolean> {
  try {
    const db = await getDatabase();
    const link = await db.collection("links").findOne({
      _id: new ObjectId(id),
      userId: new ObjectId(userId),
    });

    if (!link) return false;

    // Delete link and cascade its click events
    await db.collection("links").deleteOne({ _id: link._id });
    await db.collection("clickEvents").deleteMany({ linkId: link._id });
    return true;
  } catch {
    return false;
  }
}
