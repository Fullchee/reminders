# Reminders

The default branch is `master`; there is no `main`.

Use bun for every install and script; `bun.lock` is the only lockfile.

## Code

- `src/core/` is shared logic, `web/` is the site, `worker/` is the API. Import with `#core/*`, `#web/*` and `#worker/*`.
- `bun run dev` serves the site and the Worker on a local D1 database.
- TanStack Router writes `web/route-tree.gen.ts` on each dev, build or test run. Commit it; never edit it.
- Start the name of a test file in `web/routes/` with `-`, or the router treats it as a page.

## Agent skills

### Issue tracker

Backlog.md tasks in `backlog/`, through `bun run --silent backlog <command>`. Read `docs/agents/issue-tracker.md` before you create, claim or close a task.

### Triage labels

`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Checks and worktrees

Read `docs/agents/checks.md` before you push, and `docs/agents/worktrees.md` when you create a worktree.

### Domain docs

One root `GLOSSARY.md` and `docs/adr/`. See `docs/agents/domain.md`.
