import assert from "node:assert/strict";
import test from "node:test";
import { getWeekLifecycle, selectFeaturedWeek } from "./weekSelection.js";

const now = new Date("2026-10-06T12:00:00.000Z");

function week(id, startsAt, endsAt, status = "published", number = 1) {
  return {
    id,
    number,
    startsAt: new Date(startsAt),
    endsAt: new Date(endsAt),
    status,
  };
}

test("selects the active week by Firestore timestamp boundaries", () => {
  const active = week("active", "2026-10-01T00:00:00Z", "2026-10-08T00:00:00Z");
  const upcoming = week("upcoming", "2026-10-10T00:00:00Z", "2026-10-17T00:00:00Z");
  const completed = week("completed", "2026-09-20T00:00:00Z", "2026-09-27T00:00:00Z");

  assert.equal(getWeekLifecycle(active, now), "active");
  assert.equal(selectFeaturedWeek([upcoming, completed, active], now)?.id, "active");
});

test("prefers the nearest upcoming week when no week is active", () => {
  const farther = week("farther", "2026-11-01T00:00:00Z", "2026-11-08T00:00:00Z", "published", 5);
  const nearest = week("nearest", "2026-10-07T00:00:00Z", "2026-10-14T00:00:00Z", "published", 4);
  const completed = week("completed", "2026-09-20T00:00:00Z", "2026-09-27T00:00:00Z");

  assert.equal(selectFeaturedWeek([farther, completed, nearest], now)?.id, "nearest");
});

test("falls back to the most recently completed week and then the archive", () => {
  const older = week("older", "2026-09-01T00:00:00Z", "2026-09-08T00:00:00Z");
  const latest = week("latest", "2026-09-22T00:00:00Z", "2026-09-29T00:00:00Z");
  const archived = week("archived", "2026-10-01T00:00:00Z", "2026-10-08T00:00:00Z", "archived");

  assert.equal(selectFeaturedWeek([older, latest], now)?.id, "latest");
  assert.equal(getWeekLifecycle(archived, now), "archived");
  assert.equal(selectFeaturedWeek([archived], now)?.id, "archived");
  assert.equal(selectFeaturedWeek([], now), null);
});

test("handles timestamp-like Firestore values and exact start/end boundaries", () => {
  const start = Date.parse("2026-10-06T12:00:00Z");
  const exactStart = {
    ...week("exact-start", "2026-10-06T12:00:00Z", "2026-10-07T12:00:00Z"),
    startsAt: { toMillis: () => start },
  };
  const exactEnd = week("exact-end", "2026-10-05T12:00:00Z", "2026-10-06T12:00:00Z");

  assert.equal(getWeekLifecycle(exactStart, now), "active");
  assert.equal(getWeekLifecycle(exactEnd, now), "completed");
});
