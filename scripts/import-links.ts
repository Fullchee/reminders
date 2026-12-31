import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";
import { z } from "zod";
import { importSql, readLinksDump } from "./links-dump.ts";

const USAGE = "Usage: bun scripts/import-links.ts <links_dump.sql> --local | --remote";
const ROOT = path.join(import.meta.dirname, "..");

const resultSchema = z.tuple([z.object({ results: z.array(z.object({ id: z.number() })) })]);

/** Runs Wrangler and returns what it prints; stops the import when it fails. */
function wrangler(...args: string[]) {
  const { status, stdout } = spawnSync("bunx", ["wrangler", ...args], {
    cwd: ROOT,
    encoding: "utf8",
    stdio: ["inherit", "pipe", "inherit"],
  });

  if (status !== 0) {
    console.error(stdout);
    process.exit(1);
  }

  return stdout;
}

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { local: { type: "boolean", default: false }, remote: { type: "boolean", default: false } },
});
const [dumpPath] = positionals;

if (!dumpPath || positionals.length > 1 || values.local === values.remote) {
  console.error(USAGE);
  process.exit(1);
}

const { rowCount, links, duplicates } = readLinksDump(readFileSync(dumpPath, "utf8"));

// A deploy applies the migrations to the remote database.
if (values.local) wrangler("d1", "migrations", "apply", "reminders", "--local");

const target = values.local ? "--local" : "--remote";
const output = wrangler("d1", "execute", "reminders", target, "--json", "--command", importSql(links));
const [{ results: added }] = resultSchema.parse(JSON.parse(output));

for (const { id, url, title } of duplicates) console.log(`Duplicate URL, merged: row ${id}, ${title}, ${url}`);

console.log(
  `Links read: ${rowCount}. Added: ${added.length}. Merged as duplicate URLs: ${duplicates.length}. ` +
    `Already in the ${values.local ? "local" : "remote"} database, left unchanged: ${links.length - added.length}.`,
);
