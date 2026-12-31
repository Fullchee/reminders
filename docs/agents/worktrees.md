# Worktrees

Prepare a new worktree from its root:

1. `bun install --frozen-lockfile`: installs the packages from `bun.lock`, the Backlog.md CLI included.
2. `bunx playwright install chromium --only-shell`: downloads the browser for the `*.browser.test.tsx` tests. It does nothing when the browser is already there.
