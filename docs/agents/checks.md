# Checks

Run both before each push:

1. `bun run check`: format, lint, types and tests. `bun run format` fixes the format.
2. `bun run build`: builds the site and the Worker.

Run one test file with `bunx vp test run <file>`. Import test helpers from `vite-plus/test`.
