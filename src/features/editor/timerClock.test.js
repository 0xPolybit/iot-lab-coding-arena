import assert from "node:assert/strict";
import test from "node:test";
import { elapsedCompetitionSeconds, estimateServerClockOffset } from "./timerClock.js";

test("estimates local clock drift from a server timestamp and request midpoint", () => {
  assert.equal(estimateServerClockOffset(10_200, 9_000, 9_400), 1_000);
});

test("elapsed time uses the synchronized clock and does not pause on restart", () => {
  const startedAt = 1_000_000;
  const persistedStartedAt = startedAt;
  const localNowAfterRestart = 1_300_000;
  assert.equal(elapsedCompetitionSeconds(persistedStartedAt, localNowAfterRestart, 500), 300);
});

test("elapsed time never becomes negative if the local clock is behind", () => {
  assert.equal(elapsedCompetitionSeconds(20_000, 10_000, 0), 0);
});
