import { z } from "zod";

export const linkSchema = z.object({
  id: z.number().int(),
  title: z.string(),
  /** Null only for an imported link that never had a URL. */
  url: z.string().nullable(),
  keywords: z.array(z.string()),
  /** Markdown. */
  notes: z.string(),
  /** Seconds. */
  startTime: z.number().int(),
  flag: z.boolean(),
  /** The number of Toronto days on which the owner saved the link. */
  views: z.number().int(),
  /** A Toronto day as YYYY-MM-DD, or null when the link was never accessed. */
  lastAccessed: z.string().nullable(),
});

export type Link = z.infer<typeof linkSchema>;

export const linksSchema = z.array(linkSchema);

/** The link is null when there are no links yet. */
export const randomLinkSchema = z.object({ link: linkSchema.nullable() });

export type RandomLink = z.infer<typeof randomLinkSchema>;

export const keywordsSchema = z.array(z.string());

const urlSchema = z
  .string()
  .trim()
  .pipe(z.url({ protocol: /^https?$/, error: "Enter a full URL that starts with https:// or http://." }));

export const newLinkSchema = z.object({
  /** When empty, a YouTube link gets its title from YouTube. */
  title: z.string().trim(),
  url: urlSchema,
  keywords: z.array(z.string().trim().min(1)).transform((keywords) => [...new Set(keywords)]),
  notes: z.string(),
  /** When null or 0, the start time comes from the YouTube URL. */
  startTime: z.number().int().min(0).nullable(),
});

export type NewLink = z.infer<typeof newLinkSchema>;

export const linkUpdateSchema = newLinkSchema.extend({ url: urlSchema.nullable(), flag: z.boolean() });

export type LinkUpdate = z.infer<typeof linkUpdateSchema>;
