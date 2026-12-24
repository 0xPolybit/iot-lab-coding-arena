import type { FirestoreDate, Submission } from "../../types/models";
import { getActivityDateRange } from "../../lib/activityDateRange.ts";

export type ActivityLevel = 0 | 1 | 2 | 3 | 4;

export interface ActivityDay {
  date: Date | null;
  count: number;
  level: ActivityLevel;
}

export interface ActivityWeek {
  days: ActivityDay[];
  monthLabel: string;
}

export interface ActivityGridData {
  weeks: ActivityWeek[];
  totalSubmissions: number;
  activeDays: number;
}

function localDay(value: FirestoreDate): Date {
  const date = value instanceof Date ? value : value.toDate();
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function dateKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function levelForCount(count: number): ActivityLevel {
  if (count === 0) return 0;
  if (count <= 2) return 1;
  if (count <= 5) return 2;
  if (count <= 9) return 3;
  return 4;
}

export function buildActivityGrid(
  submissions: readonly Submission[],
  now = new Date(),
): ActivityGridData {
  const { today, start: rangeStart } = getActivityDateRange(now);
  const gridStart = new Date(rangeStart);
  gridStart.setDate(gridStart.getDate() - gridStart.getDay());

  const countsByDate = new Map<string, number>();
  for (const submission of submissions) {
    const submittedAt = submission.submittedAt ?? submission.createdAt;
    if (!submittedAt) continue;
    const day = localDay(submittedAt);
    if (day < rangeStart || day > today) continue;
    const key = dateKey(day);
    countsByDate.set(key, (countsByDate.get(key) ?? 0) + 1);
  }

  const days: ActivityDay[] = [];
  for (const date = new Date(gridStart); date <= today; date.setDate(date.getDate() + 1)) {
    const day = new Date(date);
    if (day < rangeStart) {
      days.push({ date: null, count: 0, level: 0 });
      continue;
    }
    const count = countsByDate.get(dateKey(day)) ?? 0;
    days.push({ date: day, count, level: levelForCount(count) });
  }

  const monthFormatter = new Intl.DateTimeFormat("en-IN", { month: "short" });
  const weeks: ActivityWeek[] = [];
  for (let offset = 0; offset < days.length; offset += 7) {
    const weekDays = days.slice(offset, offset + 7);
    while (weekDays.length < 7) weekDays.push({ date: null, count: 0, level: 0 });

    const monthStart = weekDays.find(
      (day) => day.date && day.date >= rangeStart && day.date.getDate() === 1,
    )?.date;
    const firstVisibleDay =
      weekDays.find((day) => day.date && day.date >= rangeStart)?.date ?? null;
    const monthDate = monthStart ?? (weeks.length === 0 ? firstVisibleDay : null);
    weeks.push({
      days: weekDays,
      monthLabel: monthDate ? monthFormatter.format(monthDate) : "",
    });
  }

  // The opening partial month gives up its label when the next month starts too close to fit both.
  if (weeks[1]?.monthLabel || weeks[2]?.monthLabel) weeks[0].monthLabel = "";

  return {
    weeks,
    totalSubmissions: [...countsByDate.values()].reduce((total, count) => total + count, 0),
    activeDays: countsByDate.size,
  };
}
