---
id: TASK-1.1
title: Start the repo from a fresh history without the GraphQL example
status: In Progress
assignee:
  - '@Fullchee'
created_date: '2026-12-31T13:31:49Z'
updated_date: '2026-12-31T13:54:37Z'
field_updated_at:
  status: '2026-12-31T13:54:37.579Z'
  assignee: '2026-12-31T13:54:37.579Z'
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
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
All the code here is a GraphQL and MongoDB example by another author, and none of it is used. The owner approved clearing the history on 2026-12-30.

Make one new root commit that keeps `AGENTS.md`, `CLAUDE.md`, `.claude/`, `docs/`, `backlog/` and `.gitignore`. This task needs one force push to `master`, so run it alone, before any other task starts. The repo keeps its name and its default branch.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 A git bundle of every old branch exists outside the repo, `git bundle verify` passes, and the task records its path
- [ ] #2 `master` on GitHub has one root commit, and `src/`, `util/`, `.babelrc` and the MongoDB dependencies are gone
- [ ] #3 The `mongo-migration`, Dependabot and Renovate branches are deleted and their pull requests are closed
- [ ] #4 The Backlog.md CLI still runs from the repo and lists these tasks
<!-- AC:END -->
