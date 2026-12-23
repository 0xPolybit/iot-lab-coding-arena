import assert from "node:assert/strict";
import test from "node:test";
import { getActivityDateRange } from "./activityDateRange.ts";
import { buildActivityGrid } from "../features/profile/activityGridModel.ts";
import type { Submission } from "../types/models.ts";

function submission(id: string, timestamp: Date, legacy = false): Submission {
  return {
    id,
    uid: "student",
    weekId: "week-1",
    questionId: "question-1",
    language: "python",
    status: "ACCEPTED",
    ...(legacy ? { createdAt: timestamp } : { submittedAt: timestamp }),
  };
}

test("activity date range uses local midnight bounds for 365 displayed days", () => {
  const now = new Date(2026, 11, 4, 18, 30, 15);
  const range = getActivityDateRange(now);
  const expectedStart = new Date(2026, 11, 4);
  expectedStart.setDate(expectedStart.getDate() - 364);
  const expectedEnd = new Date(2026, 11, 5);

  assert.equal(range.today.getTime(), new Date(2026, 11, 4).getTime());
  assert.equal(range.start.getTime(), expectedStart.getTime());
  assert.equal(range.endExclusive.getTime(), expectedEnd.getTime());
  assert.equal(range.start.getHours(), 0);
  assert.equal(range.endExclusive.getHours(), 0);
});

test("activity grid honors its local boundaries and legacy createdAt fallback", () => {
  const now = new Date(2026, 11, 4, 18, 30, 15);
  const range = getActivityDateRange(now);
  const beforeStart = new Date(range.start.getTime() - 1);
  const todayLastMoment = new Date(range.endExclusive.getTime() - 1);

  const activity = buildActivityGrid(
    [
      submission("start", range.start),
      submission("legacy", new Date(range.start.getTime() + 86_400_000), true),
      submission("today", todayLastMoment),
      submission("before", beforeStart),
      submission("tomorrow", range.endExclusive),
    ],
    now,
  );

  assert.equal(activity.totalSubmissions, 3);
  assert.equal(activity.activeDays, 3);
});

test("month labels never sit closer than three weeks apart", () => {
  for (let day = 0; day < 366; day += 1) {
    const { weeks } = buildActivityGrid([], new Date(2026, 0, 1 + day));
    const labelled = weeks.flatMap((week, index) => (week.monthLabel ? [index] : []));
    labelled.slice(1).forEach((index, i) => assert.ok(index - labelled[i] >= 3));
  }
});
