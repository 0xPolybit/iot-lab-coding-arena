function timestampMillis(value) {
  if (value instanceof Date) return value.getTime();
  if (typeof value?.toMillis === "function") return value.toMillis();
  if (typeof value?.toDate === "function") return value.toDate().getTime();
  return Number.NaN;
}

export function getWeekLifecycle(week, now = new Date()) {
  if (week.status === "archived") return "archived";

  const nowMillis = timestampMillis(now);
  const startsAt = timestampMillis(week.startsAt);
  const endsAt = timestampMillis(week.endsAt);

  if (startsAt > nowMillis) return "upcoming";
  if (endsAt <= nowMillis) return "completed";
  return "active";
}

function byStartDescending(left, right) {
  return (
    timestampMillis(right.startsAt) - timestampMillis(left.startsAt) ||
    right.number - left.number ||
    left.id.localeCompare(right.id)
  );
}

export function selectFeaturedWeek(weeks, now = new Date()) {
  const grouped = { active: [], upcoming: [], completed: [], archived: [] };
  for (const week of weeks) grouped[getWeekLifecycle(week, now)].push(week);

  if (grouped.active.length > 0) return grouped.active.sort(byStartDescending)[0];
  if (grouped.upcoming.length > 0) {
    return grouped.upcoming.sort(
      (left, right) =>
        timestampMillis(left.startsAt) - timestampMillis(right.startsAt) ||
        left.number - right.number ||
        left.id.localeCompare(right.id),
    )[0];
  }
  if (grouped.completed.length > 0) {
    return grouped.completed.sort(
      (left, right) =>
        timestampMillis(right.endsAt) - timestampMillis(left.endsAt) ||
        byStartDescending(left, right),
    )[0];
  }
  return grouped.archived.sort(byStartDescending)[0] ?? null;
}
