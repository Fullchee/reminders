import { readFile } from "node:fs/promises";
import path from "node:path";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vite-plus/test";
import { getPlatformProxy } from "wrangler";
import { linkSchema, linksSchema } from "#core/link.ts";
import type { Link, LinkUpdate, NewLink } from "#core/link.ts";
import { handleRequest } from "#worker/app.ts";
import type { Env } from "#worker/env.ts";
import { liveServices } from "#worker/services.ts";

const ROOT = path.join(import.meta.dirname, "..");
const SONG: NewLink = {
  title: "A song",
  url: "https://example.com/song.mp3",
  keywords: ["Music"],
  notes: "**Loud**",
  startTime: null,
};
const VIDEO: NewLink = { ...SONG, title: "A video", url: "https://www.youtube.com/watch?v=CPLdltN7wgE" };

let platform: Awaited<ReturnType<typeof getPlatformProxy<Env>>>;
let now: Date;
let youTubeRequests: string[];
let youTubeAnswer: () => Response;

beforeAll(async () => {
  platform = await getPlatformProxy<Env>({ configPath: path.join(ROOT, "wrangler.jsonc"), persist: false });
  const migration = await readFile(path.join(ROOT, "migrations/0001_links.sql"), "utf8");
  await platform.env.DB.prepare(migration).run();
}, 30_000);

afterAll(async () => {
  await platform.dispose();
});

beforeEach(async () => {
  await platform.env.DB.prepare("DELETE FROM links").run();
  now = new Date("2026-03-10T16:00:00Z");
  youTubeRequests = [];
  youTubeAnswer = () => Response.json({ author_name: "jawed", title: "Me at the zoo" });
});

function call(method: string, pathname: string, body?: unknown) {
  const init = body === undefined ? { method } : { method, body: JSON.stringify(body) };

  return handleRequest(new Request(`http://localhost/api${pathname}`, init), platform.env, {
    ...liveServices,
    now: () => now,
    fetch: async (url) => {
      youTubeRequests.push(url.href);

      return youTubeAnswer();
    },
  });
}

async function add(link: Partial<NewLink> = {}) {
  const response = await call("POST", "/links", { ...SONG, ...link });

  return response.json<Link>();
}

const editable = ({ title, url, keywords, notes, startTime, flag }: Link): LinkUpdate => ({
  title,
  url,
  keywords,
  notes,
  startTime,
  flag,
});

async function update(link: Link, changes: Partial<LinkUpdate> = {}) {
  const response = await call("PUT", `/links/${link.id}`, { ...editable(link), ...changes });

  return response.json<Link>();
}

const read = async (pathname: string) => (await call("GET", pathname)).json();

describe("adding a link", () => {
  it("saves the link, counts the first view and returns it by ID", async () => {
    const response = await call("POST", "/links", SONG);
    const link = await response.json<Link>();

    expect(response.status).toBe(201);
    expect(link).toStrictEqual({
      id: expect.any(Number),
      title: "A song",
      url: "https://example.com/song.mp3",
      keywords: ["Music"],
      notes: "**Loud**",
      startTime: 0,
      flag: false,
      views: 1,
      lastAccessed: "2026-03-10",
    });
    await expect(read(`/links/${link.id}`)).resolves.toStrictEqual(link);
  });

  it("returns the existing link unchanged when the URL exists", async () => {
    const existing = await add({ ...VIDEO, startTime: 12 });
    now = new Date("2026-03-15T16:00:00Z");
    youTubeAnswer = () => new Response("Unauthorized", { status: 401 });

    const response = await call("POST", "/links", {
      title: "",
      url: "https://youtu.be/CPLdltN7wgE?t=99",
      keywords: ["Other"],
      notes: "Other",
      startTime: 5,
    });

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toStrictEqual(existing);
    await expect(read(`/links/${existing.id}`)).resolves.toStrictEqual(existing);
  });

  it.each([
    ["a URL without https://", { ...SONG, url: "example.com" }],
    ["a script URL", { ...SONG, url: "javascript:alert(1)" }],
    ["a negative start time", { ...SONG, startTime: -1 }],
    ["a missing title", { ...SONG, title: undefined }],
  ])("refuses %s", async (_name, body) => {
    expect((await call("POST", "/links", body)).status).toBe(400);
    await expect(read("/links")).resolves.toStrictEqual([]);
  });

  it("refuses a body that is not JSON", async () => {
    const request = new Request("http://localhost/api/links", { method: "POST", body: "{" });

    expect((await handleRequest(request, platform.env, liveServices)).status).toBe(400);
  });
});

describe("YouTube links", () => {
  it.each([
    ["the form first", 12, "https://www.youtube.com/watch?v=CPLdltN7wgE&t=90s", 12],
    ["the URL when the form has none", null, "https://www.youtube.com/watch?v=CPLdltN7wgE&t=90s", 90],
    ["the URL when the form has 0", 0, "https://youtu.be/CPLdltN7wgE?t=90", 90],
    ["0 when neither has one", null, "https://youtu.be/CPLdltN7wgE", 0],
  ])("save the short URL, and take the start time from %s", async (_name, startTime, url, expected) => {
    await expect(add({ url, startTime })).resolves.toMatchObject({
      url: "https://youtu.be/CPLdltN7wgE",
      startTime: expected,
    });
  });

  it("get the author and title from YouTube when the title is blank", async () => {
    await expect(add({ ...VIDEO, title: " " })).resolves.toMatchObject({ title: "jawed: Me at the zoo" });
    expect(youTubeRequests).toStrictEqual([
      "https://www.youtube.com/oembed?format=json&url=https%3A%2F%2Fwww.youtube.com%2Fwatch%3Fv%3DCPLdltN7wgE",
    ]);
  });

  it("keep the owner's title without asking YouTube", async () => {
    await expect(add(VIDEO)).resolves.toMatchObject({ title: "A video" });
    expect(youTubeRequests).toStrictEqual([]);
  });

  it("are not saved when YouTube answers 401 for the title", async () => {
    youTubeAnswer = () => new Response("Unauthorized", { status: 401 });

    const response = await call("POST", "/links", { ...VIDEO, title: "" });

    expect(response.status).toBe(422);
    await expect(response.json()).resolves.toStrictEqual({
      error:
        "The YouTube video's author may have disabled playback outside of YouTube. To save the link anyway, enter a title.",
    });
    await expect(read("/links")).resolves.toStrictEqual([]);
  });

  it("are saved without a title when YouTube does not know the video", async () => {
    youTubeAnswer = () => new Response("Bad Request", { status: 400 });

    await expect(add({ ...VIDEO, title: "" })).resolves.toMatchObject({ title: "" });
  });
});

it("saves another site's link without a title, without asking YouTube", async () => {
  await expect(add({ title: "" })).resolves.toMatchObject({ title: "" });
  expect(youTubeRequests).toStrictEqual([]);
});

describe("updating a link", () => {
  it("saves every field", async () => {
    const link = await add();
    const changes: LinkUpdate = {
      title: "New",
      url: "https://www.youtube.com/shorts/CPLdltN7wgE",
      keywords: ["B", "A", "B"],
      notes: "New notes",
      startTime: 7,
      flag: true,
    };

    const updated = await update(link, changes);

    expect(updated).toStrictEqual({
      ...link,
      ...changes,
      url: "https://youtu.be/CPLdltN7wgE",
      keywords: ["B", "A"],
    });
    await expect(read(`/links/${link.id}`)).resolves.toStrictEqual(updated);
  });

  it("adds one view on each new Toronto day", async () => {
    const link = await add();

    // 23:59 in Toronto, which is already the next day in UTC.
    now = new Date("2026-03-11T03:59:00Z");
    await expect(update(link)).resolves.toMatchObject({ views: 1, lastAccessed: "2026-03-10" });

    now = new Date("2026-03-11T04:00:00Z");
    await expect(update(link)).resolves.toMatchObject({ views: 2, lastAccessed: "2026-03-11" });
    await expect(update(link)).resolves.toMatchObject({ views: 2, lastAccessed: "2026-03-11" });
  });

  it("counts the first view of an imported link that was never accessed and has no URL", async () => {
    const { results } = await platform.env.DB.prepare("INSERT INTO links (title) VALUES ('Old') RETURNING id").all<{
      id: number;
    }>();
    const link = linkSchema.parse(await read(`/links/${results[0]?.id}`));

    expect(link).toMatchObject({ url: null, views: 0, lastAccessed: null });
    await expect(update(link)).resolves.toMatchObject({ url: null, views: 1, lastAccessed: "2026-03-10" });
  });

  it("refuses the URL of another link", async () => {
    const other = await add(VIDEO);
    const link = await add();

    const response = await call("PUT", `/links/${link.id}`, { ...editable(link), url: other.url });

    expect(response.status).toBe(409);
    await expect(read(`/links/${link.id}`)).resolves.toStrictEqual(link);
  });
});

it("deletes a link", async () => {
  const link = await add();

  expect((await call("DELETE", `/links/${link.id}`)).status).toBe(204);
  expect((await call("GET", `/links/${link.id}`)).status).toBe(404);
});

describe("an unknown ID", () => {
  it.each(["/links/999999", "/links/99999999999999999999"])("answers 404 on %s", async (pathname) => {
    const body = { ...SONG, flag: false };

    const response = await call("GET", pathname);

    expect(response.status).toBe(404);
    await expect(response.json()).resolves.toStrictEqual({ error: "This link does not exist." });
    expect((await call("PUT", pathname, body)).status).toBe(404);
    expect((await call("DELETE", pathname)).status).toBe(404);
  });
});

describe("a random link", () => {
  it("is null when there are no links", async () => {
    const response = await call("GET", "/links/random");

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toStrictEqual({ link: null });
  });

  it("is one of the links", async () => {
    const link = await add();

    await expect(read("/links/random")).resolves.toStrictEqual({ link });
  });

  it("is never the excepted link while there is another one", async () => {
    const seen = await add();
    const other = await add(VIDEO);

    const answers = await Promise.all(Array.from({ length: 20 }, () => read(`/links/random?except=${seen.id}`)));

    expect(answers).toStrictEqual(answers.map(() => ({ link: other })));
  });

  it("is the excepted link when it is the only one", async () => {
    const link = await add();

    await expect(read(`/links/random?except=${link.id}`)).resolves.toStrictEqual({ link });
  });
});

it("lists each keyword once, in alphabetical order", async () => {
  await add({ keywords: ["Work", "apple"] });
  await add({ ...VIDEO, keywords: ["Banana", "Work"] });

  await expect(read("/keywords")).resolves.toStrictEqual(["apple", "Banana", "Work"]);
});

describe("search", () => {
  beforeEach(async () => {
    await add({ title: "Émile 100% R&D", keywords: ["Deep Work"], notes: "" });
    await add({ ...VIDEO, title: "Other", keywords: ["Music"], notes: "Plays LOUD" });
  });

  it.each([
    ["part of a title in another case", "émile", ["Émile 100% R&D"]],
    ["part of the notes in another case", "loud", ["Other"]],
    ["one whole keyword", "Deep Work", ["Émile 100% R&D"]],
    ["part of a keyword, which is no match", "Deep", []],
    ["a percent sign as plain text", "0% r&d", ["Émile 100% R&D"]],
    ["an underscore as plain text", "_", []],
    ["nothing, which matches every link", "", ["Émile 100% R&D", "Other"]],
  ])("matches %s", async (_name, query, titles) => {
    const links = linksSchema.parse(await read(`/links?q=${encodeURIComponent(query)}`));

    expect(links.map(({ title }) => title)).toStrictEqual(titles);
  });
});
