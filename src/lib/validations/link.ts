import { z } from "zod";
import { RESERVED_SLUGS } from "@/config/plans";

export const createLinkSchema = z.object({
  destinationUrl: z
    .string()
    .trim()
    .min(1, "Destination URL is required")
    .url("Please enter a valid URL (starting with http:// or https://)")
    .refine((url) => {
      try {
        const parsed = new URL(url);
        return parsed.protocol === "http:" || parsed.protocol === "https:";
      } catch {
        return false;
      }
    }, "Only HTTP and HTTPS URLs are supported"),
  customSlug: z
    .string()
    .trim()
    .optional()
    .refine((slug) => {
      if (!slug || slug.length === 0) return true;
      return /^[a-zA-Z0-9-_]{3,30}$/.test(slug);
    }, "Custom slug must be 3-30 characters long and contain only letters, numbers, hyphens, or underscores")
    .refine((slug) => {
      if (!slug) return true;
      return !RESERVED_SLUGS.has(slug.toLowerCase());
    }, "This slug is reserved for Linkly system pages"),
  title: z.string().trim().max(120, "Title cannot exceed 120 characters").optional(),
  description: z.string().trim().max(300, "Description cannot exceed 300 characters").optional(),
  tags: z.array(z.string().trim().max(30)).max(5, "Maximum 5 tags allowed").optional(),
  expiresAt: z.string().optional().nullable(),
  utm: z
    .object({
      source: z.string().trim().max(50).optional(),
      medium: z.string().trim().max(50).optional(),
      campaign: z.string().trim().max(50).optional(),
      term: z.string().trim().max(50).optional(),
      content: z.string().trim().max(50).optional(),
    })
    .optional(),
});

export const updateLinkSchema = createLinkSchema.partial();

export const checkSlugSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(3, "Slug must be at least 3 characters")
    .max(30, "Slug must be at most 30 characters")
    .regex(/^[a-zA-Z0-9-_]+$/, "Slug can only contain alphanumeric characters, hyphens, and underscores")
    .refine((slug) => !RESERVED_SLUGS.has(slug.toLowerCase()), "This slug is reserved"),
});
