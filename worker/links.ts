import type { z } from "zod";
import { keywordsSchema, linkUpdateSchema, newLinkSchema } from "#core/link.ts";
import type { Link, NewLink, RandomLink } from "#core/link.ts";
import { torontoDay } from "#core/toronto-day.ts";
import { parseYouTubeUrl, shortYouTubeUrl } from "#core/youtube.ts";
import type { Env } from "#worker/env.ts";
import { errorResponse } from "#worker/error-response.ts";
import type { Services } from "#worker/services.ts";
import { fetchYouTubeTitle } from "#worker/youtube-title.ts";

type LinkRow = {
  id: number;
  title: string;
  url: string | null;
  keywords: string;
  notes: string;
  start_time: number;
  flag: 0 | 1;
  views: number;
  last_accessed: string | null;
};

const toLink = ({ start_time, last_accessed, ...row }: LinkRow): Link => ({
  ...row,
  keywords: keywordsSchema.parse(JSON.parse(row.keywords)),
  startTime: start_time,
  flag: row.flag === 1,
  lastAccessed: last_accessed,
});

const linkNotFound = () => errorResponse(404, "This link does not exist.");

const linkResponse = (row: LinkRow | null) => (row ? Response.json(toLink(row)) : linkNotFound());

const linkById = (env: Env, id: number) => env.DB.prepare("SELECT * FROM links WHERE id = ?").bind(id).first<LinkRow>();

const linkByUrl = (env: Env, url: string | null) =>
  env.DB.prepare("SELECT * FROM links WHERE url = ?").bind(url).first<LinkRow>();

async function parseBody<Schema extends z.ZodType>(request: Request, schema: Schema) {
  const body = schema.safeParse(await request.json().catch(() => null));

  if (body.success) return body.data;

  const [issue] = body.error.issues;
  const field = issue?.path.join(".");

  return errorResponse(400, field ? `${field}: ${issue?.message}` : "Send the link as JSON.");
}

/** Shortens a YouTube URL and takes the start time from it when the form has none. */
function normalizeUrl(url: string | null, formStartTime: number | null) {
  const video = url === null ? null : parseYouTubeUrl(url);

  return {
    videoId: video?.id,
    url: video ? shortYouTubeUrl(video.id) : url,
    startTime: formStartTime || video?.startTime || 0,
  };
}

/** Returns the title to save, or the response that refuses the link. */
async function resolveTitle({ title }: Pick<NewLink, "title">, videoId: string | undefined, services: Services) {
  if (title || !videoId) return title;

  return (
    (await fetchYouTubeTitle(videoId, services)) ??
    errorResponse(
      422,
      "The YouTube video's author may have disabled playback outside of YouTube. To save the link anyway, enter a title.",
    )
  );
}

export async function getLink(env: Env, id: number) {
  return linkResponse(await linkById(env, id));
}

/** Returns the excepted link only when there is no other one. */
export async function getRandomLink(env: Env, exceptId: number) {
  const row = await env.DB.prepare("SELECT * FROM links ORDER BY id = ?, random() LIMIT 1")
    .bind(exceptId)
    .first<LinkRow>();

  return Response.json({ link: row && toLink(row) } satisfies RandomLink);
}

export async function getKeywords(env: Env) {
  const { results } = await env.DB.prepare(
    `SELECT DISTINCT keyword.value AS keyword
     FROM links, json_each(links.keywords) AS keyword
     ORDER BY keyword.value COLLATE NOCASE, keyword.value`,
  ).all<{ keyword: string }>();

  return Response.json(results.map(({ keyword }) => keyword));
}

export async function searchLinks(env: Env, query: string) {
  const { results } = await env.DB.prepare("SELECT * FROM links ORDER BY id").all<LinkRow>();
  const text = query.trim().toLowerCase();

  // SQLite ignores case only for A to Z, so the match happens here.
  const matches = ({ title, notes, keywords }: Link) =>
    title.toLowerCase().includes(text) || notes.toLowerCase().includes(text) || keywords.includes(query.trim());

  return Response.json(results.map(toLink).filter(matches));
}

export async function addLink(request: Request, env: Env, services: Services) {
  const body = await parseBody(request, newLinkSchema);

  if (body instanceof Response) return body;

  const { videoId, url, startTime } = normalizeUrl(body.url, body.startTime);
  const existing = await linkByUrl(env, url);

  if (existing) return linkResponse(existing);

  const title = await resolveTitle(body, videoId, services);

  if (title instanceof Response) return title;

  const added = await env.DB.prepare(
    `INSERT INTO links (title, url, keywords, notes, start_time, views, last_accessed)
     VALUES (?, ?, ?, ?, ?, 1, ?)
     ON CONFLICT (url) DO NOTHING
     RETURNING *`,
  )
    .bind(title, url, JSON.stringify(body.keywords), body.notes, startTime, torontoDay(services.now()))
    .first<LinkRow>();

  // Nothing is added when a second click saved the same URL during the title download.
  return added ? Response.json(toLink(added), { status: 201 }) : linkResponse(await linkByUrl(env, url));
}

export async function updateLink(request: Request, env: Env, services: Services, id: number) {
  const body = await parseBody(request, linkUpdateSchema);

  if (body instanceof Response) return body;

  if (!(await linkById(env, id))) return linkNotFound();

  const { videoId, url, startTime } = normalizeUrl(body.url, body.startTime);
  const sameUrl = await linkByUrl(env, url);

  if (sameUrl && sameUrl.id !== id) return errorResponse(409, "Another link already has this URL.");

  const title = await resolveTitle(body, videoId, services);

  if (title instanceof Response) return title;

  const updated = await env.DB.prepare(
    `UPDATE links
     SET title = ?1, url = ?2, keywords = ?3, notes = ?4, start_time = ?5, flag = ?6,
       views = views + (last_accessed IS NOT ?7), last_accessed = ?7
     WHERE id = ?8
     RETURNING *`,
  )
    .bind(
      title,
      url,
      JSON.stringify(body.keywords),
      body.notes,
      startTime,
      Number(body.flag),
      torontoDay(services.now()),
      id,
    )
    .first<LinkRow>();

  return linkResponse(updated);
}

export async function deleteLink(env: Env, id: number) {
  const deleted = await env.DB.prepare("DELETE FROM links WHERE id = ? RETURNING id").bind(id).first();

  return deleted ? new Response(null, { status: 204 }) : linkNotFound();
}
