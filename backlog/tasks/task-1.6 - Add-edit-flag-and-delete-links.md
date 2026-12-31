---
id: TASK-1.6
title: Add, edit, flag and delete links
status: Done
assignee:
  - '@Fullchee'
created_date: '2026-12-31T13:31:55Z'
updated_date: '2026-12-31T14:40:27Z'
field_updated_at:
  status: '2026-12-31T14:40:27.225Z'
  assignee: '2026-12-31T14:29:50.317Z'
  content: '2026-12-31T14:40:27.226Z'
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
  - at: '2026-12-31T14:29:50Z'
    from: To Do
    status: In Progress
  - at: '2026-12-31T14:40:26Z'
    checked: {ac: [1, 2, 3, 4, 5, 6, 7, 8]}
  - at: '2026-12-31T14:40:27Z'
    from: In Progress
    status: Done
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The owner writes takeaways while they watch, so the edit form sits beside the player. Notes are Markdown text, which removes TinyMCE and its API key.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 The owner can add a link, and can edit the title, URL, start time, keywords and notes of a link; the page then shows the saved values
- [x] #2 The keyword field suggests existing keywords, accepts new ones and capitalizes their first letter
- [x] #3 The notes field can switch between Markdown text and a formatted preview
- [x] #4 Add starts an empty form that keeps the keywords of the link on screen
- [x] #5 Flag and Unflag save at once and show the new state
- [x] #6 Delete asks for confirmation that names the link, then shows another random link
- [x] #7 A button copies the URL
- [x] #8 A failed save shows the error and keeps what the owner typed
<!-- AC:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Built: an edit form beside the player (below it on phones) for title, URL, start time, keywords and Markdown notes with a preview; an /add page that keeps the keywords of the link on screen; and Flag/Unflag, Copy URL and Delete with a dialog that names the link.

Checks after the rebase on master: `bun run check` passes (162 tests) and `bun run build` passes.

Browser, against the local Worker and D1, before the two review fixes: add, edit, a failed save, flag, copy, delete and the phone layout worked. Not tried in a browser: picking a suggested keyword, Unflag, and the preview with real notes; unit tests cover the suggestions offered, Unflag and the preview. The two review fixes were not tried in a browser; each has a test that failed before the fix.

Review: fixed two bugs. Reopening the delete dialog during a delete left the page on the deleted link, and a typed keyword was lost when the keyword list changed during a save. No unfixed findings.

Minor points the review dismissed:
- Cancel during a running delete closes the dialog but does not stop the delete, and a later error stays in the closed dialog. The link stays on screen and the owner can retry.
- If the answer to a successful delete is lost, a retry says that the link does not exist. Random leaves the page.
- The URL field refuses an uppercase HTTPS:// that the API accepts.

Leaving the page drops unsaved edits without a warning; the criteria do not ask for one.
<!-- SECTION:FINAL_SUMMARY:END -->
