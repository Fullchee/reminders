import { z } from "zod";
import type { Link } from "#core/link.ts";
import { parseYouTubeUrl, shortYouTubeUrl } from "#core/youtube.ts";

export type DumpLink = Pick<Link, "title" | "url" | "keywords" | "notes" | "startTime" | "lastAccessed">;

const TABLE =
  /^COPY "public"\."links" \("id", "keywords", "title", "url", "takeaways", "last_accessed"\) FROM stdin;\n(.*?)^\\\.$/ms;
const NEVER_ACCESSED = "1970-01-01";
// The old site saved some keyword objects as this text, so the keywords themselves are lost.
const LOST_KEYWORD = "[object Object]";

const text = z.string().nullable();
const rowSchema = z.tuple([z.string(), text, z.string(), z.string(), text, z.iso.date().nullable()]);

const COPY_ESCAPES: Record<string, string> = { b: "\b", f: "\f", n: "\n", r: "\r", t: "\t", v: "\v" };

const decodeCopyField = (field: string) =>
  field === String.raw`\N`
    ? null
    : field.replaceAll(/\\(.)/g, (_escape, character: string) => COPY_ESCAPES[character] ?? character);

const MARKDOWN_TAGS: Record<string, string> = {
  "<p>": "\n\n",
  "</p>": "\n\n",
  "<br>": "\\\n",
  "<strong>": "**",
  "</strong>": "**",
  "<em>": "*",
  "</em>": "*",
  "<span>": "",
  "</span>": "",
};
const ENTITIES: Record<string, string> = {
  "&nbsp;": " ",
  "&rsquo;": "’",
  "&quot;": '"',
  "&#39;": "'",
  "&lt;": "<",
  "&gt;": ">",
  "&amp;": "&",
};

function convert(conversions: Record<string, string>, html: string) {
  const markdown = conversions[html];

  if (markdown === undefined) throw new Error(`${html} has no Markdown conversion. Add one to scripts/links-dump.ts.`);

  return markdown;
}

const htmlTextToMarkdown = (html: string) =>
  html
    .replaceAll(/\s+/g, " ")
    .replaceAll(/&#?\w+;/g, (entity) => convert(ENTITIES, entity))
    .replaceAll(/[\\`*_<]/g, String.raw`\$&`);

const htmlTagToMarkdown = (html: string) =>
  convert(MARKDOWN_TAGS, html.toLowerCase().replace(/^(<\/?[a-z][a-z0-9]*).*$/s, "$1>"));

function toMarkdown(notes: string) {
  if (!/<\/?[a-z][^>]*>/i.test(notes)) return notes;

  return (
    notes
      // Markdown does not format text that has a space just inside its asterisks.
      .replaceAll(/(<(?:strong|em)>)((?:\s|&nbsp;)+)/g, "$2$1")
      .replaceAll(/((?:\s|&nbsp;)+)(<\/(?:strong|em)>)/g, "$2$1")
      .split(/(<[^>]+>)/)
      .map((part) => (part.startsWith("<") ? htmlTagToMarkdown(part) : htmlTextToMarkdown(part)))
      .join("")
      .replaceAll(/ *(\\?\n) */g, "$1")
      .replaceAll(/\n{3,}/g, "\n\n")
      .trim()
  );
}

const splitKeywords = (keywords: string) => [
  ...new Set(
    keywords
      .split(",")
      .map((keyword) => keyword.trim())
      .filter((keyword) => keyword && keyword !== LOST_KEYWORD),
  ),
];

function readRow(line: string) {
  const [id, keywords, title, url, takeaways, lastAccessed] = rowSchema.parse(line.split("\t").map(decodeCopyField));
  const video = parseYouTubeUrl(url);
  const link: DumpLink = {
    title,
    url: video ? shortYouTubeUrl(video.id) : url || null,
    keywords: splitKeywords(keywords ?? ""),
    notes: toMarkdown(takeaways ?? ""),
    startTime: video?.startTime ?? 0,
    lastAccessed: lastAccessed === NEVER_ACCESSED ? null : lastAccessed,
  };

  return { id, link };
}

const laterDay = (a: string | null, b: string | null) => ((a ?? "") > (b ?? "") ? a : b);

const mergeLinks = (first: DumpLink, second: DumpLink): DumpLink => ({
  title: first.title || second.title,
  url: first.url,
  keywords: [...new Set([...first.keywords, ...second.keywords])],
  notes: first.notes.includes(second.notes) ? first.notes : `${first.notes}\n\n${second.notes}`.trim(),
  startTime: first.startTime || second.startTime,
  lastAccessed: laterDay(first.lastAccessed, second.lastAccessed),
});

/** Reads the links table from a Postgres dump. Rows with the same URL become one link; `duplicates` lists the later rows. */
export function readLinksDump(dump: string) {
  const table = TABLE.exec(dump)?.[1];

  if (table === undefined) throw new Error("The file does not hold the whole links table in Postgres COPY format.");

  const rows = table.split("\n").filter(Boolean).map(readRow);
  const links: DumpLink[] = [];
  const duplicates: { id: string; url: string; title: string }[] = [];

  for (const { id, link } of rows) {
    const index = link.url === null ? -1 : links.findIndex(({ url }) => url === link.url);
    const first = links[index];

    if (first && link.url !== null) {
      links[index] = mergeLinks(first, link);
      duplicates.push({ id, url: link.url, title: link.title });
    } else {
      links.push(link);
    }
  }

  return { rowCount: rows.length, links, duplicates };
}

/**
 * Returns one statement that adds the links that D1 does not hold yet, and returns the ID of each added link.
 * A link without a URL is known by its title.
 */
export const importSql = (links: DumpLink[]) =>
  `INSERT INTO links (title, url, keywords, notes, start_time, last_accessed)
   SELECT value ->> 'title', value ->> 'url', value -> 'keywords', value ->> 'notes', value ->> 'startTime',
     value ->> 'lastAccessed'
   FROM json_each('${JSON.stringify(links).replaceAll("'", "''")}')
   WHERE NOT EXISTS (
     SELECT 1 FROM links
     WHERE links.url IS value ->> 'url' AND (links.url IS NOT NULL OR links.title = value ->> 'title')
   )
   ORDER BY key
   RETURNING id`;
