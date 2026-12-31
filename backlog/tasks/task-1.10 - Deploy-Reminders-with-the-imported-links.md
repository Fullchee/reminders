---
id: TASK-1.10
title: Deploy Reminders with the imported links
status: To Do
assignee: []
created_date: '2026-12-31T13:31:59Z'
updated_date: '2026-12-31T13:32:21Z'
field_updated_at:
  content: '2026-12-31T13:32:21.419Z'
labels:
  - ready-for-agent
dependencies:
  - TASK-1.4
  - TASK-1.6
  - TASK-1.7
  - TASK-1.8
  - TASK-1.9
parent_task_id: TASK-1
ordinal: 11000
workflow_history:
  - at: '2026-12-31T13:32:00Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The old site has no working API, so the owner has no app until this ships.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 `bun run deploy` runs the checks, applies the D1 migrations and deploys the Worker, and stops when a step fails
- [ ] #2 The live database holds the links from the 2020 dump, and the count matches the local import
- [ ] #3 A request without a login gets no data from the site or `/api/*`
- [ ] #4 In a signed-in browser, the live site shows a random link, plays a video and finds a link by search
- [ ] #5 The README gives the live URL and the deploy command
<!-- AC:END -->
