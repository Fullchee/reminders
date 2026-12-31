// The Swedish date format is YYYY-MM-DD.
const format = new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Toronto" });

/** Returns the day in Toronto as YYYY-MM-DD. */
export const torontoDay = (date: Date) => format.format(date);
