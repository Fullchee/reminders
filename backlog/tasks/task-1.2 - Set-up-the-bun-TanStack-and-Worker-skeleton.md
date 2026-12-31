---
id: TASK-1.2
title: Set up the bun, TanStack and Worker skeleton
status: Done
assignee:
  - '@Fullchee'
created_date: '2026-12-31T13:31:50Z'
updated_date: '2026-12-31T14:05:04Z'
field_updated_at:
  status: '2026-12-31T14:05:04.366Z'
  assignee: '2026-12-31T13:56:45.151Z'
  content: '2026-12-31T14:05:04.366Z'
labels:
  - ready-for-agent
dependencies:
  - TASK-1.1
parent_task_id: TASK-1
ordinal: 3000
workflow_history:
  - at: '2026-12-31T13:31:51Z'
    status: To Do
  - at: '2026-12-31T13:56:45Z'
    from: To Do
    status: In Progress
  - at: '2026-12-31T14:05:03Z'
    checked: {ac: [1, 2, 3, 4, 5, 6]}
  - at: '2026-12-31T14:05:04Z'
    from: In Progress
    status: Done
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Every later task needs a place to put its code. Follow the layout of the journal app: `src/core` for shared logic, `web/` for the site and `worker/` for the API. Copy only what this app needs, because the goal is a small app. The public `prices` repo has a working example of the Worker, D1 and Access parts. The `fz:playbook` page `cloudflare-worker` lists the practices.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 `bun install` and `bun run dev` start the site and the Worker on a local D1 database, with no Cloudflare account
- [x] #2 A TanStack Router page reads `/api/health` through TanStack Query
- [x] #3 `bun run check` runs the linter, the type check and the tests, and passes
- [x] #4 The Worker verifies the Cloudflare Access token on `/api/*`, allows only the owner email, and rejects every request while Access is not configured; localhost skips the check
- [x] #5 Only `bun.lock` exists: `package-lock.json` is deleted
- [x] #6 README, AGENTS.md and `docs/agents/` give bun commands and the new checks, with no npm or MongoDB left
<!-- AC:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Built the skeleton: `src/core` for shared logic, `web/` for the TanStack Router and Query site, and `worker/` for the API with D1 and the Access check.

Checks:
- `bun run check` passes: format, lint, types and 20 tests. The Worker tests use a real local D1.
- `bun run build` passes.
- `bun run dev` starts the site and the Worker with no Cloudflare account. A real browser showed "Connected to the database."
- In `wrangler dev`, a request with the live hostname got 401 and localhost got 200.

Review fixed two things: a failed Access key download is now a logged 500 instead of a 401, and `.gitignore` covers every `.dev.vars*` file. No findings are left unfixed.

Not tested: a real Access token, because Access is not set up until TASK-1.9. The tests use locally signed tokens.

For later tasks:
- TASK-1.3 adds the D1 migrations folder, sets `migrations_dir` and applies local migrations in the `dev` script.
- TASK-1.9 fills in `database_id` and the Access vars, and sets the `OWNER_EMAIL` secret.
<!-- SECTION:FINAL_SUMMARY:END -->
