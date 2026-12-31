---
id: TASK-1.4
title: Import the 2020 links dump into D1
status: Done
assignee:
  - '@Fullchee'
created_date: '2026-12-31T13:31:52Z'
updated_date: '2026-12-31T14:27:20Z'
field_updated_at:
  status: '2026-12-31T14:27:20.005Z'
  assignee: '2026-12-31T14:15:02.993Z'
  content: '2026-12-31T14:27:20.005Z'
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
  - at: '2026-12-31T14:15:02Z'
    from: To Do
    status: In Progress
  - at: '2026-12-31T14:27:19Z'
    checked: {ac: [1, 2, 3, 4, 5, 6]}
  - at: '2026-12-31T14:27:20Z'
    from: In Progress
    status: Done
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The owner chose the September 2020 dump as the only data source. It holds 60 links in Postgres `COPY` format, and its columns differ from the new table: `takeaways` becomes notes and holds some HTML, and `keywords` is one text value. The date 1970-01-01 means that the link was never accessed. One row has no URL.

This repo is public, so read the dump from a path and do not commit it.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 One bun command imports the dump into the local or the remote D1 database, and its output states the number of links read, added and merged
- [x] #2 All 60 rows are accounted for: each one is a link, or is reported as a duplicate URL
- [x] #3 HTML in notes becomes Markdown, and YouTube URLs are saved in the short form
- [x] #4 A 1970-01-01 date is stored as never accessed
- [x] #5 A second run changes nothing
- [x] #6 A test covers these rules with invented rows
<!-- AC:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Built the import command: `bun scripts/import-links.ts <links_dump.sql> --local` or `--remote`. It reads the dump from a path; the dump is not committed.

Checks:
- `bun run check` passes (101 tests) and `bun run build` passes, on the latest master.
- Real dump, empty local D1: 60 read, 60 added, 0 merged. The dump has no duplicate URLs, so merging is tested only with invented rows.
- Second local run: 0 added, and the rows stayed identical.
- All 23 rows dated 1970-01-01 are stored as never accessed, YouTube URLs are in the short form, and the row without a URL has a null URL.

Not verified: a successful `--remote` import. The remote `reminders` database does not exist yet (TASK-1.9). One `--remote` attempt stopped with exit code 1 because the database was not found, and wrote nothing. TASK-1.10 runs the live import and checks its count.

For TASK-1.10: apply the D1 migrations before the `--remote` import, because only `--local` applies them itself.

Unfixed review finding (minor): no doc names the import command, only its usage message does. Another task owned README.md during this run.

A rerun leaves links already in D1 unchanged. It adds back links that the owner deleted or whose URL changed, and the link without a URL if its title or URL changed.
<!-- SECTION:FINAL_SUMMARY:END -->
