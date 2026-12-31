---
id: TASK-1.3
title: Store links in D1 and serve them from the Worker
status: To Do
assignee: []
created_date: '2026-12-31T13:31:51Z'
updated_date: '2026-12-31T13:32:18Z'
field_updated_at:
  content: '2026-12-31T13:32:18.877Z'
labels:
  - ready-for-agent
dependencies:
  - TASK-1.2
references:
  - https://github.com/Fullchee/django_reminders/blob/HEAD/api/views.py
  - https://github.com/Fullchee/django_reminders/blob/HEAD/api/helper.py
parent_task_id: TASK-1
ordinal: 4000
workflow_history:
  - at: '2026-12-31T13:31:52Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The pages need the same link rules as the Django API, without Postgres. A link has a title, URL, keywords, notes in Markdown, start time in seconds, flag, view count and last accessed date.

A view is a day on which the owner saved the link, not a page load. Days are Toronto days.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 The API can return a random link, one link by ID, all keywords in order, and search results; and can add, update and delete a link
- [ ] #2 An unknown ID returns 404, and a random link from an empty table returns a clear empty answer, not a 500
- [ ] #3 Search matches part of the title or notes without regard to case, or one whole keyword
- [ ] #4 A YouTube watch, short, mobile or Google redirect URL is saved as `https://youtu.be/<id>`; the examples in `test_helper.py` pass
- [ ] #5 The start time comes from the form, then from the `t` value in the YouTube URL, then is 0
- [ ] #6 A YouTube link saved without a title gets "<author>: <title>" from YouTube oEmbed; a 401 returns the message that the author may have disabled playback elsewhere
- [ ] #7 Adding a URL that exists returns the existing link unchanged
- [ ] #8 An update sets last accessed to today, and adds one view only if the link was not already accessed today
<!-- AC:END -->
