import { parseYouTubeUrl } from "#core/youtube.ts";

const IMGUR_HOST = /^((i|m|www)\.)?imgur\.com$/;

/** An Imgur page has the same path as its image file, without the extension. */
function imgurImageUrl({ pathname }: URL) {
  const file = /\.(jpe?g|png|gif|webp)$/i.test(pathname) ? pathname : `${pathname.replace(/\.\w+$/, "")}.jpg`;

  return `https://i.imgur.com${file}`;
}

/** Returns what the page can play or show for a URL, or null when there is nothing. */
export function mediaFor(text: string) {
  const video = parseYouTubeUrl(text);

  if (video) return { type: "video", id: video.id } as const;

  const url = URL.parse(text);

  if (!url) return null;
  if (/\.mp3$/i.test(url.pathname)) return { type: "audio", url: text } as const;
  if (IMGUR_HOST.test(url.hostname)) return { type: "image", url: imgurImageUrl(url) } as const;
  if (/\.(jpg|png)$/i.test(url.pathname)) return { type: "image", url: text } as const;

  return null;
}
