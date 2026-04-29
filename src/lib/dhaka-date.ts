/** Bangladesh has no DST; +06:00 matches Asia/Dhaka year-round. */
export const DHAKA_TZ = "Asia/Dhaka";

/** Calendar date in Dhaka as `YYYY-MM-DD` (for comparisons). */
export function calendarDateKeyInDhaka(date: Date): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: DHAKA_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const y = parts.find((p) => p.type === "year")?.value;
  const m = parts.find((p) => p.type === "month")?.value;
  const d = parts.find((p) => p.type === "day")?.value;
  if (!y || !m || !d) {
    throw new Error("calendarDateKeyInDhaka: unexpected Intl output");
  }
  return `${y}-${m}-${d}`;
}

/** Parse `YYYY-MM-DD` from an `<input type="date">` into a Date at start of that calendar day in Dhaka. */
export function dhakaMidnightForCalendarDate(ymd: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(ymd.trim());
  if (!m) return null;
  return new Date(`${m[1]}-${m[2]}-${m[3]}T00:00:00+06:00`);
}
