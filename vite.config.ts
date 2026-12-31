import path from "node:path";
import { cloudflare } from "@cloudflare/vite-plugin";
import tailwindcss from "@tailwindcss/vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite-plus";
import { playwright } from "vite-plus/test/browser-playwright";

const webRoot = path.join(import.meta.dirname, "web");

export default defineConfig({
  root: webRoot,
  build: { outDir: path.join(import.meta.dirname, "dist"), emptyOutDir: true },
  plugins: [
    tanstackRouter({
      target: "react",
      routesDirectory: path.join(webRoot, "routes"),
      generatedRouteTree: path.join(webRoot, "route-tree.gen.ts"),
      quoteStyle: "double",
      semicolons: true,
      addExtensions: true,
      autoCodeSplitting: true,
    }),
    react(),
    tailwindcss(),
    // The Cloudflare plugin starts workerd, which can't load the test runner; tests reach D1 through getPlatformProxy.
    process.env["VITEST"] === undefined &&
      cloudflare({
        configPath: path.join(import.meta.dirname, "wrangler.jsonc"),
        // Wrangler keeps its local D1 here, so both use the same database.
        persistState: { path: path.join(import.meta.dirname, ".wrangler/state") },
      }),
  ],
  fmt: {
    printWidth: 120,
    ignorePatterns: [
      // The Backlog.md CLI writes these files in its own style.
      "backlog/**",
      // TanStack Router writes this file on every dev and build run.
      "web/route-tree.gen.ts",
    ],
  },
  lint: {
    ignorePatterns: ["dist/**", "web/route-tree.gen.ts"],
    plugins: ["eslint", "typescript", "unicorn", "oxc", "import", "promise", "react", "jsx-a11y", "vitest"],
    categories: { correctness: "error", suspicious: "error", perf: "error" },
    rules: {
      // tsconfig's jsx setting is react-jsx, which needs no React import.
      "react/react-in-jsx-scope": "off",
      "import/no-unassigned-import": ["error", { allow: ["**/*.css"] }],
    },
    options: { typeAware: true, typeCheck: true, denyWarnings: true, reportUnusedDisableDirectives: "error" },
  },
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: "unit",
          root: import.meta.dirname,
          include: ["{scripts,src,web,worker}/**/*.test.{ts,tsx}"],
          exclude: ["**/*.browser.test.tsx"],
        },
      },
      {
        extends: true,
        // Vite must find every package at the start: one that it finds later reloads the page and breaks the tests.
        optimizeDeps: { entries: ["**/*.tsx"] },
        test: {
          name: "browser",
          root: import.meta.dirname,
          include: ["web/**/*.browser.test.tsx"],
          browser: { enabled: true, headless: true, provider: playwright(), instances: [{ browser: "chromium" }] },
        },
      },
    ],
  },
});
