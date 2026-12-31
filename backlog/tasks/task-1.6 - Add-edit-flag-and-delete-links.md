---
id: TASK-1.6
title: Add, edit, flag and delete links
status: To Do
assignee: []
created_date: '2026-12-31T13:31:55Z'
updated_date: '2026-12-31T13:32:30Z'
field_updated_at:
  content: '2026-12-31T13:32:30.745Z'
labels:
  - ready-for-agent
dependencies:
  - TASK-1.5
references:
  - >-
    https://github.com/Fullchee/reminders-frontend/blob/HEAD/src/components/Form/Form.tsx
  - >-
    https://github.com/Fullchee/reminders-frontend/blob/HEAD/src/components/Nav/NavMoreMenu.tsx
parent_task_id: TASK-1
ordinal: 7000
workflow_history:
  - at: '2026-12-31T13:31:56Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The owner writes takeaways while they watch, so the edit form sits beside the player. Notes are Markdown text, which removes TinyMCE and its API key.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 The owner can add a link, and can edit the title, URL, start time, keywords and notes of a link; the page then shows the saved values
- [ ] #2 The keyword field suggests existing keywords, accepts new ones and capitalizes their first letter
- [ ] #3 The notes field can switch between Markdown text and a formatted preview
- [ ] #4 Add starts an empty form that keeps the keywords of the link on screen
- [ ] #5 Flag and Unflag save at once and show the new state
- [ ] #6 Delete asks for confirmation that names the link, then shows another random link
- [ ] #7 A button copies the URL
- [ ] #8 A failed save shows the error and keeps what the owner typed
<!-- AC:END -->
