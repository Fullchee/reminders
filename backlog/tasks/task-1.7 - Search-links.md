---
id: TASK-1.7
title: Search links
status: To Do
assignee: []
created_date: '2026-12-31T13:31:56Z'
updated_date: '2026-12-31T13:32:20Z'
field_updated_at:
  content: '2026-12-31T13:32:20.054Z'
labels:
  - ready-for-agent
dependencies:
  - TASK-1.5
references:
  - >-
    https://github.com/Fullchee/reminders-frontend/blob/HEAD/src/components/Search/SearchResults.tsx
parent_task_id: TASK-1
ordinal: 8000
workflow_history:
  - at: '2026-12-31T13:31:57Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The random link does not help when the owner wants one they remember. In the old app, the search page existed but no route opened it.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 A search box on every page opens `/search?q=<text>`, and text with `&` or `#` works
- [ ] #2 Each result shows the title, keywords, last accessed date and view count, and opens the link
- [ ] #3 Selecting a keyword on a link or a result searches for it
- [ ] #4 A search with no match shows "No results"
<!-- AC:END -->
