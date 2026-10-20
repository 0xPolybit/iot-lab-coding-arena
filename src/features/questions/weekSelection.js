function timestampMillis(value) {
  if (value instanceof Date) return value.getTime();
  if (typeof value?.toMillis === "function") return value.toMillis();
  if (typeof value?.toDate === "function") return value.toDate().getTime();
  return Number.NaN;
}

/** Legacy calendar selection helper retained for older application data/tests. */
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
    (right.number ?? 0) - (left.number ?? 0) ||
    left.id.localeCompare(right.id)
  );
}

/** Legacy selector retained for old weekly route compatibility. */
export function selectFeaturedWeek(weeks, now = new Date()) {
  const grouped = { active: [], upcoming: [], completed: [], archived: [] };
  for (const week of weeks) grouped[getWeekLifecycle(week, now)].push(week);

  if (grouped.active.length > 0) return grouped.active.sort(byStartDescending)[0];
  if (grouped.upcoming.length > 0) {
    return grouped.upcoming.sort(
      (left, right) =>
        timestampMillis(left.startsAt) - timestampMillis(right.startsAt) ||
        (left.number ?? 0) - (right.number ?? 0) ||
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

/** Selects a normal (non-archived) company sheet without consulting old dates. */
export function selectFeaturedSheet(sheets) {
  const available = sheets.filter((sheet) => sheet.status !== "archived");
  const candidates = available.length > 0 ? available : sheets;
  return (
    [...candidates].sort((left, right) => {
      const companyOrder = left.company.localeCompare(right.company, "en", {
        sensitivity: "base",
      });
      if (companyOrder !== 0) return companyOrder;
      const titleOrder = left.title.localeCompare(right.title, "en", { sensitivity: "base" });
      return titleOrder || left.id.localeCompare(right.id);
    })[0] ?? null
  );
}
