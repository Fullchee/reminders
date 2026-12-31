const GOOGLE_HOST = /^(www\.)?google\.[a-z.]+$/;
const YOUTUBE_HOST = /^((www|m|music)\.)?youtube\.com$/;
const VIDEO_ID = /^[\w-]{11}$/;
const TIME = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/;

/** Google search results link to a redirect page that holds the real URL. */
function redirectTarget(url: URL) {
  if (!GOOGLE_HOST.test(url.hostname) || url.pathname !== "/url") return url;

  return URL.parse(url.searchParams.get("url") || url.searchParams.get("q") || "");
}

function videoId({ hostname, pathname, searchParams }: URL) {
  if (hostname === "youtu.be") return pathname.split("/")[1];
  if (!YOUTUBE_HOST.test(hostname)) return null;
  if (pathname === "/watch") return searchParams.get("v");

  return pathname.match(/^\/shorts\/([^/]+)/)?.[1];
}

/** Reads seconds from "90", "90s" or "1h2m3s". */
function parseTime(time: string) {
  const [, hours = 0, minutes = 0, seconds = 0] = TIME.exec(time) ?? [];

  return Number(hours) * 3600 + Number(minutes) * 60 + Number(seconds);
}

/** Returns the video that a URL plays and its start time in seconds, or null when it is not a YouTube video. */
export function parseYouTubeUrl(text: string) {
  const url = URL.parse(text);
  const target = url && redirectTarget(url);
  const id = target && videoId(target);

  if (!id || !VIDEO_ID.test(id)) return null;

  return { id, startTime: parseTime(target.searchParams.get("t") ?? "") };
}

export const shortYouTubeUrl = (id: string) => `https://youtu.be/${id}`;
