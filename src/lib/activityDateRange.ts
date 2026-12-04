export interface ActivityDateRange {
  today: Date;
  start: Date;
  endExclusive: Date;
}

/** Returns the local calendar-day bounds displayed by the one-year activity grid. */
export function getActivityDateRange(now = new Date()): ActivityDateRange {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const start = new Date(today);
  start.setDate(start.getDate() - 364);
  const endExclusive = new Date(today);
  endExclusive.setDate(endExclusive.getDate() + 1);
  return { today, start, endExclusive };
}
