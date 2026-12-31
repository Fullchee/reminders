---
id: TASK-1.5
title: Show a random link with its player
status: To Do
assignee: []
created_date: '2026-12-31T13:31:54Z'
updated_date: '2026-12-31T13:32:30Z'
field_updated_at:
  content: '2026-12-31T13:32:30.212Z'
labels:
  - ready-for-agent
dependencies:
  - TASK-1.3
references:
  - >-
    https://github.com/Fullchee/reminders-frontend/blob/HEAD/src/components/Form/MediaPlayer.tsx
  - >-
    https://github.com/Fullchee/reminders-frontend/blob/HEAD/src/components/Form/FormContainer.tsx
parent_task_id: TASK-1
ordinal: 6000
workflow_history:
  - at: '2026-12-31T13:31:54Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
This is the reason the app exists: the owner opens it and gets one thing worth watching or hearing instead of a feed. Reading comes first here; the edit form is a separate task.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Opening `/` shows a random link and changes the address to `/link/<id>`, so that a reload keeps the same link
- [ ] #2 A Random button shows another link
- [ ] #3 YouTube URLs play in a video player and .mp3 URLs in an audio player, both from the start time
- [ ] #4 .jpg, .png and imgur URLs show as an image; any other URL shows "No media" and a link to it
- [ ] #5 The page shows the title, keywords, notes as formatted Markdown, view count, and last accessed as a relative date or "Never accessed before"
- [ ] #6 Loading, empty and error states are visible, and the page works at phone width
<!-- AC:END -->
