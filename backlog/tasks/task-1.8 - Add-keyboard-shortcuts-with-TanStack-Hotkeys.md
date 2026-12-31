---
id: TASK-1.8
title: Add keyboard shortcuts with TanStack Hotkeys
status: Done
assignee:
  - '@Fullchee'
created_date: '2026-12-31T13:31:57Z'
updated_date: '2026-12-31T15:00:26Z'
field_updated_at:
  status: '2026-12-31T15:00:26.081Z'
  assignee: '2026-12-31T14:49:27.066Z'
  content: '2026-12-31T15:00:26.081Z'
labels:
  - ready-for-agent
dependencies:
  - TASK-1.6
references:
  - >-
    https://github.com/Fullchee/reminders-frontend/blob/HEAD/src/components/Form/setupKeyboardShortcuts.ts
  - https://tanstack.com/hotkeys
parent_task_id: TASK-1
ordinal: 9000
workflow_history:
  - at: '2026-12-31T13:31:58Z'
    status: To Do
  - at: '2026-12-31T14:49:27Z'
    from: To Do
    status: In Progress
  - at: '2026-12-31T15:00:23Z'
    checked: {ac: [1, 2, 3, 4, 5]}
  - at: '2026-12-31T15:00:26Z'
    from: In Progress
    status: Done
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The owner used these shortcuts daily and asked for the TanStack Hotkeys library (`@tanstack/react-hotkeys`). The old code added a listener that it never removed. Read the library docs first, because it is new. Keep the Control key on macOS too, not Command.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Ctrl+A opens an empty form, Ctrl+S saves, Ctrl+R shows a random link, Ctrl+D asks to delete, and Ctrl+F changes the flag
- [x] #2 The shortcuts work while the cursor is in a form field, and the browser action for the same keys does not run
- [x] #3 Ctrl+S saves what is on screen, not an older state
- [x] #4 Shortcuts are registered only through the library, and the page shows the shortcut for each button
- [x] #5 A browser test covers each shortcut
<!-- AC:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Ctrl+A, S, R, D and F press the Add, Save, Random, Delete and Flag buttons, also from a form field. The key is Control on every platform. web/shortcut.tsx registers all shortcuts through @tanstack/react-hotkeys, and each button shows its keys.

Behaviour:
- Holding the keys runs the action once, and shortcuts wait while the delete dialog is open.
- Where a page has no button for a shortcut, the key does nothing and the browser action stays blocked. Ctrl+A on /add keeps the typed text.
- Ctrl+A opens the same form as the Add button, so it keeps the current link's keywords (TASK-1.6 criterion 4).
- Keys pressed inside the YouTube player do not reach the page: a browser limit.

Checks, on the branch rebased on main:
- bun run check: passed, 181 tests, including a real key press in headless Chromium for each shortcut.
- bun run build: passed.
- The builder also pressed all five shortcuts in Chromium on the running app with the local Worker and D1: all worked.

Review: fixed false shortcut conflict warnings in development. This was one manual review, because the code-review skill ended without a report. No unfixed findings.

Setup: a new machine needs bunx playwright install chromium --only-shell once before bun run check.
<!-- SECTION:FINAL_SUMMARY:END -->
