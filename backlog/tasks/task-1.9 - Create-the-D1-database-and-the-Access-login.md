---
id: TASK-1.9
title: Create the D1 database and the Access login
status: To Do
assignee: []
created_date: '2026-12-31T13:31:58Z'
updated_date: '2026-12-31T13:32:32Z'
field_updated_at:
  content: '2026-12-31T13:32:32.470Z'
labels:
  - ready-for-human
dependencies:
  - TASK-1.2
parent_task_id: TASK-1
ordinal: 10000
workflow_history:
  - at: '2026-12-31T13:31:59Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
These steps need the Cloudflare account of the owner. The `fz:wizard` skill can do most of them. The public `prices` repo manages the same resources with Terraform. The first deploy is a separate task: the Worker rejects every request until Access is configured.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 The `reminders` D1 database exists and its ID is in `wrangler.jsonc`
- [ ] #2 An Access app guards the `reminders` workers.dev hostname and allows only the owner
- [ ] #3 The team domain and the AUD tag are in `wrangler.jsonc`, and the owner email is a Worker secret, not in the repo
<!-- AC:END -->
