import { readFile } from "node:fs/promises";
import path from "node:path";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vite-plus/test";
import { getPlatformProxy } from "wrangler";
import type { Env } from "#worker/env.ts";
import { importSql, readLinksDump } from "./links-dump.ts";

const ROOT = path.join(import.meta.dirname, "..");

type Row = { id: string; keywords: string; title: string; url: string; takeaways: string; lastAccessed: string };

const SONG: Row = {
  id: "1",
  keywords: "Music",
  title: "A song",
  url: "https://example.com/song.mp3",
  takeaways: "",
  lastAccessed: "2020-02-05",
};

/** Builds a dump from rows whose text is already in the COPY format. */
const dump = (...rows: Partial<Row>[]) =>
  [
    "SET client_encoding = 'UTF8';",
    'COPY "public"."links" ("id", "keywords", "title", "url", "takeaways", "last_accessed") FROM stdin;',
    ...rows.map((row) => {
      const { id, keywords, title, url, takeaways, lastAccessed } = { ...SONG, ...row };

      return [id, keywords, title, url, takeaways, lastAccessed].join("\t");
    }),
    String.raw`\.`,
    "SELECT 1;",
  ].join("\n");

const readRow = (row: Partial<Row>) => readLinksDump(dump(row)).links[0];

describe("reading the dump", () => {
  it("reads every column of a row", () => {
    expect(readLinksDump(dump({ keywords: "Music,Deep Work", takeaways: "Loud" }))).toStrictEqual({
      rowCount: 1,
      links: [
        {
          title: "A song",
          url: "https://example.com/song.mp3",
          keywords: ["Music", "Deep Work"],
          notes: "Loud",
          startTime: 0,
          lastAccessed: "2020-02-05",
        },
      ],
      duplicates: [],
    });
  });

  it("decodes the escapes and nulls of the COPY format", () => {
    expect(
      readRow({ title: String.raw`One\nTwo\tThree \\n`, keywords: String.raw`\N`, takeaways: String.raw`\N` }),
    ).toMatchObject({ title: "One\nTwo\tThree \\n", keywords: [], notes: "" });
  });

  it("refuses a file without the links table", () => {
    expect(() => readLinksDump("SELECT 1;")).toThrow("links table");
  });

  it("refuses a dump that was cut off", () => {
    expect(() => readLinksDump(dump({}).split("\n").slice(0, 3).join("\n"))).toThrow("links table");
  });

  it.each(["1970-01-01", String.raw`\N`])("stores the date %s as never accessed", (lastAccessed) => {
    expect(readRow({ lastAccessed })).toMatchObject({ lastAccessed: null });
  });

  it("stores an empty URL as no URL", () => {
    expect(readRow({ url: "" })).toMatchObject({ url: null });
  });

  it.each([
    ["", []],
    ["Risk, Focus,,Risk", ["Risk", "Focus"]],
    ["[object Object],[object Object]", []],
  ])("splits the keywords %j", (keywords, expected) => {
    expect(readRow({ keywords })).toMatchObject({ keywords: expected });
  });

  it("shortens a YouTube URL and keeps its start time", () => {
    expect(readRow({ url: "https://www.youtube.com/watch?v=CPLdltN7wgE&index=4&t=90s" })).toMatchObject({
      url: "https://youtu.be/CPLdltN7wgE",
      startTime: 90,
    });
  });

  it("merges rows whose URLs become the same, and reports them", () => {
    const { rowCount, links, duplicates } = readLinksDump(
      dump(
        {
          title: "First",
          url: "https://www.youtube.com/watch?v=CPLdltN7wgE",
          keywords: "A,B",
          takeaways: "One",
          lastAccessed: "1970-01-01",
        },
        {
          id: "2",
          title: "Second",
          url: "https://youtu.be/CPLdltN7wgE?t=5",
          keywords: "B,C",
          takeaways: "Two",
          lastAccessed: "2020-03-01",
        },
        {
          id: "3",
          title: "Third",
          url: "https://youtu.be/CPLdltN7wgE",
          keywords: "",
          takeaways: "One",
          lastAccessed: "2020-02-01",
        },
      ),
    );

    expect(rowCount).toBe(3);
    expect(links).toStrictEqual([
      {
        title: "First",
        url: "https://youtu.be/CPLdltN7wgE",
        keywords: ["A", "B", "C"],
        notes: "One\n\nTwo",
        startTime: 5,
        lastAccessed: "2020-03-01",
      },
    ]);
    expect(duplicates).toStrictEqual([
      { id: "2", url: "https://youtu.be/CPLdltN7wgE", title: "Second" },
      { id: "3", url: "https://youtu.be/CPLdltN7wgE", title: "Third" },
    ]);
  });

  it("does not merge rows without a URL", () => {
    expect(readLinksDump(dump({ url: "", title: "One" }, { url: "", title: "Two" })).links).toHaveLength(2);
  });
});

describe("notes", () => {
  it.each([
    ["plain text, which stays the same", String.raw`- R&D is 2 < 3\n\n- a_b`, "- R&D is 2 < 3\n\n- a_b"],
    ["paragraphs", String.raw`<p>One</p>\n<p>&nbsp;</p>\n<p style="color: red;">Two</p>`, "One\n\nTwo"],
    ["bold and italic text", "<p>I <strong>don't</strong>&nbsp;<em>know</em>.</p>", "I **don't** *know*."],
    ["a space inside bold text", "<p>So<strong> loud </strong>now</p>", "So **loud** now"],
    ["a line break", "<p><span>Q: <br />A</span></p>", "Q:\\\nA"],
    ["entities", "<p>mother&rsquo;s &quot;R&amp;D&quot; &#39;&lt;p&gt;&#39;</p>", "mother’s \"R&D\" '\\<p>'"],
    ["characters that Markdown would format", "<p>2*3*4 [He] said</p>", String.raw`2\*3\*4 [He] said`],
  ])("convert %s", (_name, takeaways, notes) => {
    expect(readRow({ takeaways })).toMatchObject({ notes });
  });

  it.each(["<p>One</p><table></table>", "<p>1&frac12;</p>"])("refuse HTML that has no conversion: %s", (takeaways) => {
    expect(() => readRow({ takeaways })).toThrow("no Markdown conversion");
  });
});

describe("importing into D1", () => {
  let platform: Awaited<ReturnType<typeof getPlatformProxy<Env>>>;

  beforeAll(async () => {
    platform = await getPlatformProxy<Env>({ configPath: path.join(ROOT, "wrangler.jsonc"), persist: false });
    await platform.env.DB.prepare(await readFile(path.join(ROOT, "migrations/0001_links.sql"), "utf8")).run();
  }, 30_000);

  afterAll(async () => {
    await platform.dispose();
  });

  beforeEach(async () => {
    await platform.env.DB.prepare("DELETE FROM links").run();
  });

  const importDump = async (text: string) => {
    const { results } = await platform.env.DB.prepare(importSql(readLinksDump(text).links)).all();

    return results.length;
  };
  const rows = async () => {
    const { results } = await platform.env.DB.prepare("SELECT * FROM links ORDER BY id").all();

    return results;
  };

  it("adds each link, and a second run changes nothing", async () => {
    const text = dump(
      { title: "It's; a 'song'", keywords: "Music,Deep Work", takeaways: String.raw`One\nTwo` },
      { title: "No URL", url: "", keywords: "", lastAccessed: "1970-01-01" },
    );

    await expect(importDump(text)).resolves.toBe(2);

    const added = await rows();
    expect(added).toStrictEqual([
      {
        id: expect.any(Number),
        title: "It's; a 'song'",
        url: "https://example.com/song.mp3",
        keywords: '["Music","Deep Work"]',
        notes: "One\nTwo",
        start_time: 0,
        flag: 0,
        views: 0,
        last_accessed: "2020-02-05",
      },
      {
        id: expect.any(Number),
        title: "No URL",
        url: null,
        keywords: "[]",
        notes: "",
        start_time: 0,
        flag: 0,
        views: 0,
        last_accessed: null,
      },
    ]);

    await expect(importDump(text)).resolves.toBe(0);
    await expect(rows()).resolves.toStrictEqual(added);
  });

  it("leaves a link that the owner edited unchanged", async () => {
    await importDump(dump({}));
    await platform.env.DB.prepare("UPDATE links SET title = 'Edited', notes = 'Mine', views = 3").run();
    const edited = await rows();

    await expect(importDump(dump({}))).resolves.toBe(0);
    await expect(rows()).resolves.toStrictEqual(edited);
  });
});
