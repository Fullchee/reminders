---
id: TASK-1.1
title: Start the repo from a fresh history without the GraphQL example
status: Done
assignee:
  - '@Fullchee'
created_date: '2026-12-31T13:31:49Z'
updated_date: '2026-12-31T13:55:22Z'
field_updated_at:
  status: '2026-12-31T13:55:22.790Z'
  assignee: '2026-12-31T13:54:37.579Z'
  content: '2026-12-31T13:55:22.790Z'
labels:
  - ready-for-agent
dependencies: []
parent_task_id: TASK-1
ordinal: 2000
workflow_history:
  - at: '2026-12-31T13:31:50Z'
    status: To Do
  - at: '2026-12-31T13:54:37Z'
    from: To Do
    status: In Progress
  - at: '2026-12-31T13:55:22Z'
    checked: {ac: [1, 2, 3, 4]}
  - at: '2026-12-31T13:55:22Z'
    from: In Progress
    status: Done
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
All the code here is a GraphQL and MongoDB example by another author, and none of it is used. The owner approved clearing the history on 2026-12-30.

Make one new root commit that keeps `AGENTS.md`, `CLAUDE.md`, `.claude/`, `docs/`, `backlog/` and `.gitignore`. This task needs one force push to `master`, so run it alone, before any other task starts. The repo keeps its name and its default branch.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 A git bundle of every old branch exists outside the repo, `git bundle verify` passes, and the task records its path
- [x] #2 `master` on GitHub has one root commit, and `src/`, `util/`, `.babelrc` and the MongoDB dependencies are gone
- [x] #3 The `mongo-migration`, Dependabot and Renovate branches are deleted and their pull requests are closed
- [x] #4 The Backlog.md CLI still runs from the repo and lists these tasks
<!-- AC:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Replaced the history with one root commit. The backup of all 34 old GitHub refs is `~/personal-projects/reminders-history-2026-12-31.bundle` on the owner's Mac, and `git bundle verify` passes. Closed PRs 6, 8, 9, 10, 11, 12, 14 and 15 and deleted every branch except `master`. Kept a small npm `package.json` that only installs the Backlog.md CLI, until TASK-1.2 moves the repo to bun. Removed the README, which only described the example.
<!-- SECTION:FINAL_SUMMARY:END -->
