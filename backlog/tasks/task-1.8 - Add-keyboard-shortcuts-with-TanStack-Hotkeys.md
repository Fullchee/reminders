---
id: TASK-1.8
title: Add keyboard shortcuts with TanStack Hotkeys
status: To Do
assignee: []
created_date: '2026-12-31T13:31:57Z'
updated_date: '2026-12-31T13:32:31Z'
field_updated_at:
  content: '2026-12-31T13:32:31.656Z'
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
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The owner used these shortcuts daily and asked for the TanStack Hotkeys library (`@tanstack/react-hotkeys`). The old code added a listener that it never removed. Read the library docs first, because it is new. Keep the Control key on macOS too, not Command.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Ctrl+A opens an empty form, Ctrl+S saves, Ctrl+R shows a random link, Ctrl+D asks to delete, and Ctrl+F changes the flag
- [ ] #2 The shortcuts work while the cursor is in a form field, and the browser action for the same keys does not run
- [ ] #3 Ctrl+S saves what is on screen, not an older state
- [ ] #4 Shortcuts are registered only through the library, and the page shows the shortcut for each button
- [ ] #5 A browser test covers each shortcut
<!-- AC:END -->
