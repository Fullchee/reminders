---
id: TASK-1.11
title: Wrap the live site in an Android app
status: To Do
assignee: []
created_date: '2026-12-31T13:32:00Z'
updated_date: '2026-12-31T13:32:33Z'
field_updated_at:
  content: '2026-12-31T13:32:33.411Z'
labels:
  - ready-for-agent
dependencies:
  - TASK-1.10
parent_task_id: TASK-1
ordinal: 12000
workflow_history:
  - at: '2026-12-31T13:32:02Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The owner wants Reminders as an app on their phone. Do as the journal app does: a Capacitor shell that loads the live site, so that only a change to the shell needs a new APK.

The repo is public, so keep the signing key and its password out of it. Do not build a release APK or install one on the phone of the owner unless they ask.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 A bun command installs a debug build on the Android emulator
- [ ] #2 The Access login finishes inside the app, and the login remains after a restart
- [ ] #3 A YouTube video and an .mp3 play in the app, and external links open in the browser
- [ ] #4 The app shows a clear page when the site cannot load
- [ ] #5 `android/AGENTS.md` gives the commands and states where the signing key is
<!-- AC:END -->
