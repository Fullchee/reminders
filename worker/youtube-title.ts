import { z } from "zod";
import type { Services } from "#worker/services.ts";

const oEmbedSchema = z.object({ author_name: z.string(), title: z.string() });

/** Returns "<author>: <title>", "" when YouTube does not know the video, or null when it refuses to tell. */
export async function fetchYouTubeTitle(videoId: string, services: Services) {
  const url = new URL("https://www.youtube.com/oembed?format=json");
  url.searchParams.set("url", `https://www.youtube.com/watch?v=${videoId}`);

  const response = await services.fetch(url, { signal: AbortSignal.timeout(10_000) });

  if (response.status === 401) return null;

  if (!response.ok) {
    console.error(`YouTube answered ${response.status} for the title of video ${videoId}`);

    return "";
  }

  const { author_name: author, title } = oEmbedSchema.parse(await response.json());

  return `${author}: ${title}`;
}
