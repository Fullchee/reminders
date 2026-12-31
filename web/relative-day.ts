import { torontoDay } from "#core/toronto-day.ts";

const DAY_MS = 86_400_000;
const nearFormat = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
const farFormat = new Intl.RelativeTimeFormat("en");

/** Describes a Toronto day (YYYY-MM-DD) as seen from now, such as "yesterday" or "3 months ago". */
export function relativeDay(day: string, now: Date) {
  // Both days parse as midnight UTC, so the difference is a whole number of days.
  const days = (Date.parse(torontoDay(now)) - Date.parse(day)) / DAY_MS;

  if (days >= 365) return farFormat.format(-Math.floor(days / 365), "year");
  if (days >= 61) return farFormat.format(-Math.floor(days / 30.5), "month");

  return nearFormat.format(-days, "day");
}
