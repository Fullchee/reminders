---
id: TASK-1
title: Rebuild Reminders as one small app on TanStack and SQLite
status: To Do
assignee: []
created_date: '2026-12-31T13:31:48Z'
labels: []
dependencies: []
ordinal: 1000
workflow_history:
  - at: '2026-12-31T13:31:49Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Reminders shows a random video, podcast or image that reminds the owner of who they want to be. Its code is spread over five repos and its API returns a 500, so the app does not work. This repo becomes the only one.

Behavior reference: `django_reminders` for the API and `reminders-frontend` for the pages. `reminders-psql` is an abandoned start from 2020: do not copy from it.

Decisions (owner, 2026-12-30):
- Stack: the same as the journal app. One package with bun, Vite, React, TanStack Router, TanStack Query, Tailwind and one Cloudflare Worker. SQLite means Cloudflare D1.
- Use bun for every install and script.
- Data: import the September 2020 dump. Do not look for newer data on Render.
- Keep: random link, player, keywords, search, formatted notes, flag, view count, keyboard shortcuts (TanStack Hotkeys) and an Android app.
- One user, behind Cloudflare Access. The old API had no login.

Out of scope: accounts and sign-up, the `Quote` model, the `people` app, the unused link `type` column, GraphQL, TinyMCE, and the old script that tried to keep YouTube playing in the background.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Every child task is Done
- [ ] #2 The live site shows a random link from the imported data
<!-- AC:END -->
