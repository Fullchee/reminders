---
id: TASK-1.4
title: Import the 2020 links dump into D1
status: To Do
assignee: []
created_date: '2026-12-31T13:31:52Z'
updated_date: '2026-12-31T13:32:29Z'
field_updated_at:
  content: '2026-12-31T13:32:29.606Z'
labels:
  - ready-for-agent
dependencies:
  - TASK-1.3
references:
  - >-
    https://github.com/Fullchee/reminders-backend/blob/776587e8925daaa8246b0f6c68e28bfda4acd718/db/links_dump.sql
parent_task_id: TASK-1
ordinal: 5000
workflow_history:
  - at: '2026-12-31T13:31:53Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The owner chose the September 2020 dump as the only data source. It holds 60 links in Postgres `COPY` format, and its columns differ from the new table: `takeaways` becomes notes and holds some HTML, and `keywords` is one text value. The date 1970-01-01 means that the link was never accessed. One row has no URL.

This repo is public, so read the dump from a path and do not commit it.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 One bun command imports the dump into the local or the remote D1 database, and its output states the number of links read, added and merged
- [ ] #2 All 60 rows are accounted for: each one is a link, or is reported as a duplicate URL
- [ ] #3 HTML in notes becomes Markdown, and YouTube URLs are saved in the short form
- [ ] #4 A 1970-01-01 date is stored as never accessed
- [ ] #5 A second run changes nothing
- [ ] #6 A test covers these rules with invented rows
<!-- AC:END -->
