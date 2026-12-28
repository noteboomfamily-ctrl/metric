/** Calendar day (YYYY-MM-DD) of an instant, as seen in the given time zone. */
export function dayKey(iso: string, timeZone: string): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(iso));
}

/** Moves a YYYY-MM-DD key by whole calendar days. Pure date arithmetic, so DST never shifts it. */
export function shiftDayKey(key: string, days: number): string {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

/**
 * Label for a day header: "Vandaag", "Gisteren", or the Dutch date. The year is only shown when it
 * differs from the current year in that time zone.
 */
export function dayLabel(key: string, timeZone: string, now = new Date()): string {
  const today = dayKey(now.toISOString(), timeZone);
  if (key === today) return "Vandaag";
  if (key === shiftDayKey(today, -1)) return "Gisteren";
  const [y, m, d] = key.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  const text = new Intl.DateTimeFormat("nl-NL", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long" }).format(date);
  return today.slice(0, 4) === key.slice(0, 4) ? text : `${text} ${y}`;
}

/**
 * Splits a list that is already sorted newest first into runs of one calendar day each.
 * Order and pagination stay as they were: a run continues across pages until the day changes.
 */
export function groupByDay<T extends { startedAt: string }>(items: T[], timeZone: string, now = new Date()) {
  const groups: { key: string; label: string; items: T[] }[] = [];
  for (const item of items) {
    const key = dayKey(item.startedAt, timeZone);
    const last = groups[groups.length - 1];
    if (last && last.key === key) last.items.push(item);
    else groups.push({ key, label: dayLabel(key, timeZone, now), items: [item] });
  }
  return groups;
}
