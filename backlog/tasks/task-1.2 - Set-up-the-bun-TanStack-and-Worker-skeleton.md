---
id: TASK-1.2
title: Set up the bun, TanStack and Worker skeleton
status: To Do
assignee: []
created_date: '2026-12-31T13:31:50Z'
updated_date: '2026-12-31T13:32:29Z'
field_updated_at:
  content: '2026-12-31T13:32:29.008Z'
labels:
  - ready-for-agent
dependencies:
  - TASK-1.1
parent_task_id: TASK-1
ordinal: 3000
workflow_history:
  - at: '2026-12-31T13:31:51Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Every later task needs a place to put its code. Follow the layout of the journal app: `src/core` for shared logic, `web/` for the site and `worker/` for the API. Copy only what this app needs, because the goal is a small app. The public `prices` repo has a working example of the Worker, D1 and Access parts. The `fz:playbook` page `cloudflare-worker` lists the practices.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 `bun install` and `bun run dev` start the site and the Worker on a local D1 database, with no Cloudflare account
- [ ] #2 A TanStack Router page reads `/api/health` through TanStack Query
- [ ] #3 `bun run check` runs the linter, the type check and the tests, and passes
- [ ] #4 The Worker verifies the Cloudflare Access token on `/api/*`, allows only the owner email, and rejects every request while Access is not configured; localhost skips the check
- [ ] #5 Only `bun.lock` exists: `package-lock.json` is deleted
- [ ] #6 README, AGENTS.md and `docs/agents/` give bun commands and the new checks, with no npm or MongoDB left
<!-- AC:END -->
