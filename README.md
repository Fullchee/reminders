# Reminders

Shows a random video, podcast or image that reminds the owner of who they want to be. It is being rebuilt: the site shows, adds, edits, deletes and searches links.

One Cloudflare Worker serves the site and its API, with a D1 (SQLite) database. The site uses React, TanStack Router, TanStack Query and Tailwind.

## Develop

You need [bun](https://bun.sh) and Node 26. You do not need a Cloudflare account.

```sh
bun install
bunx playwright install chromium --only-shell   # the browser for the tests
bun run dev      # the site and the Worker on http://localhost:5173, with a local D1 database
bun run check    # format, lint, types and tests
```

## Layout

- `src/core/`: logic and data shapes that the site and the Worker share.
- `web/`: the site. Each file in `web/routes/` is one page.
- `worker/`: the API under `/api/*`. `worker/app.ts` lists the routes.
- `migrations/`: the D1 schema. `bun run dev` applies it to the local database. Never edit an applied file; add a new one.

## Sign-in

Cloudflare Access guards the live site. The Worker also checks the Access token on `/api/*` and allows only the owner. It rejects every request until all three of these have a value:

- `ACCESS_TEAM_DOMAIN` and `ACCESS_AUD`: vars in `wrangler.jsonc`.
- `OWNER_EMAIL`: a secret, set with `bunx wrangler secret put OWNER_EMAIL`.

Requests to `localhost` skip the check.

## Tasks

Open work is in `backlog/tasks/`. Run `bun run backlog browser` to see the board.
