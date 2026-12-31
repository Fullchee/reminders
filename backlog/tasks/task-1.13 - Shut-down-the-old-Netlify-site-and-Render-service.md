---
id: TASK-1.13
title: Shut down the old Netlify site and Render service
status: To Do
assignee: []
created_date: '2026-12-31T13:32:04Z'
updated_date: '2026-12-31T13:32:37Z'
field_updated_at:
  content: '2026-12-31T13:32:37.546Z'
labels:
  - ready-for-human
dependencies:
  - TASK-1.10
parent_task_id: TASK-1
ordinal: 14000
workflow_history:
  - at: '2026-12-31T13:32:05Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The Netlify site still loads but cannot get data, and the Render API has no login on its delete route. Both need the accounts of the owner.

Before you delete the Render service, look for a database there. The owner chose the 2020 dump, but a deleted database cannot come back, so export it first if it exists.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 `fullchee-reminders.netlify.app` and `fullchee-reminders.onrender.com` no longer serve the app
- [ ] #2 The task records whether a Render database existed and, if so, that an export was saved privately
- [ ] #3 The old TinyMCE API key is revoked
<!-- AC:END -->
