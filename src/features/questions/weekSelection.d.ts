import type { Week } from "../../types/models";

export type WeekLifecycle = "active" | "upcoming" | "completed" | "archived";

export function getWeekLifecycle(week: Week, now?: Date | { toMillis(): number }): WeekLifecycle;
export function selectFeaturedWeek(weeks: Week[], now?: Date | { toMillis(): number }): Week | null;
export function selectFeaturedSheet(sheets: Week[]): Week | null;
