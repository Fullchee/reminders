import { expect, it } from "vite-plus/test";
import { relativeDay } from "#web/relative-day.ts";

// 23:30 on 10 March in Toronto, which is already 11 March in UTC.
const NOW = new Date("2026-03-11T03:30:00Z");

it.each([
  ["2026-03-10", "today"],
  ["2026-03-09", "yesterday"],
  // The clocks changed on 8 March, so these days are not a multiple of 24 hours apart.
  ["2026-03-07", "3 days ago"],
  ["2026-01-10", "59 days ago"],
  ["2026-01-08", "2 months ago"],
  ["2025-03-11", "11 months ago"],
  ["2025-03-10", "1 year ago"],
  ["2020-09-01", "5 years ago"],
])("describes %s as %s", (day, description) => {
  expect(relativeDay(day, NOW)).toBe(description);
});
