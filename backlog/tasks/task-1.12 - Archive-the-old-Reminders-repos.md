---
id: TASK-1.12
title: Archive the old Reminders repos
status: To Do
assignee: []
created_date: '2026-12-31T13:32:02Z'
updated_date: '2026-12-31T13:32:35Z'
field_updated_at:
  content: '2026-12-31T13:32:35.384Z'
labels:
  - ready-for-agent
dependencies:
  - TASK-1.10
  - TASK-1.11
parent_task_id: TASK-1
ordinal: 13000
workflow_history:
  - at: '2026-12-31T13:32:03Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The owner wants one Reminders repo. Archiving on GitHub makes a repo read-only and can be undone, so do not delete any of them. `reminders-backend` is already archived. Use the personal GitHub account, as `docs/agents/issue-tracker.md` describes.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 The README of `reminders-frontend`, `django_reminders`, `reminders-psql` and `reminders-native` starts with a link to this repo
- [ ] #2 `gh repo view` reports all four repos and `reminders-backend` as archived
<!-- AC:END -->
