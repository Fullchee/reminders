---
id: TASK-1.5
title: Show a random link with its player
status: Done
assignee:
  - '@Fullchee'
created_date: '2026-12-31T13:31:54Z'
updated_date: '2026-12-31T14:28:31Z'
field_updated_at:
  status: '2026-12-31T14:28:31.435Z'
  assignee: '2026-12-31T14:15:01.766Z'
  content: '2026-12-31T14:28:31.435Z'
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
  - at: '2026-12-31T14:15:01Z'
    from: To Do
    status: In Progress
  - at: '2026-12-31T14:28:30Z'
    checked: {ac: [1, 2, 3, 4, 5, 6]}
  - at: '2026-12-31T14:28:31Z'
    from: In Progress
    status: Done
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
This is the reason the app exists: the owner opens it and gets one thing worth watching or hearing instead of a feed. Reading comes first here; the edit form is a separate task.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Opening `/` shows a random link and changes the address to `/link/<id>`, so that a reload keeps the same link
- [x] #2 A Random button shows another link
- [x] #3 YouTube URLs play in a video player and .mp3 URLs in an audio player, both from the start time
- [x] #4 .jpg, .png and imgur URLs show as an image; any other URL shows "No media" and a link to it
- [x] #5 The page shows the title, keywords, notes as formatted Markdown, view count, and last accessed as a relative date or "Never accessed before"
- [x] #6 Loading, empty and error states are visible, and the page works at phone width
<!-- AC:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
`/` picks a random link and moves to `/link/<id>`; a reload keeps it. The Random button calls `GET /api/links/random?except=<id>` and says so when there is only one link. The page plays YouTube and .mp3 from the start time, shows .jpg, .png and imgur images, and shows "No media" with a link otherwise.

Checks, after the rebase onto master:
- `bun run check`: passes, 140 tests.
- `bun run build`: passes.
- Builder and reviewer browser checks on the dev server at 375 px wide: no sideways scroll; video, audio, image and image fallback work. The loading, empty and "only link" states are covered by tests only.

Also fixed:
- `/link/<id>` was blank on the dev server because `web/index.html` loaded `./main.tsx` by a relative path. No automated test covers this.
- Random waited forever when the device was offline; it now shows the connection error.

Review: no unfixed findings. Accepted as is:
- A removed imgur image shows the picture imgur sends instead of the fallback, because imgur answers with a real image.
- Imgur albums should show the image fallback with a link, because they have no direct image address (not tried).
- `/link/1.5` says "Not found." while `/link/abc` says "This link does not exist.": wording only.
- The tests print a harmless happy-dom message about iframes.

The repo lists no definition of done.
<!-- SECTION:FINAL_SUMMARY:END -->
