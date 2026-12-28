import assert from "node:assert/strict";
import test from "node:test";
import type { Attempt } from "../../types/models";
import { marathons } from "../events/marathons.ts";
import { marathonCertificate, sheetCertificate, sheetCompletedAt } from "./certificates.ts";

const questions = [{ id: "two-sum" }, { id: "lru-cache" }];
// Only two-sum is shared between the two sheets.
const equivalent = (sheetId: string, questionId: string) =>
  questionId === "two-sum" ? ["adobe", "google"] : [sheetId];

function attempt(weekId: string, questionId: string, solvedAt: number | null) {
  return {
    weekId,
    questionId,
    status: solvedAt === null ? "in_progress" : "solved",
    solvedAt: solvedAt === null ? null : new Date(solvedAt),
  } as Attempt;
}

test("a sheet is complete once every problem has a solve that counts", () => {
  const completedAt = (...attempts: Attempt[]) =>
    sheetCompletedAt("adobe", questions, attempts, equivalent);

  assert.equal(completedAt(), null);
  assert.equal(completedAt(attempt("adobe", "two-sum", 10)), null);
  assert.equal(
    completedAt(attempt("adobe", "two-sum", 10), attempt("adobe", "lru-cache", null)),
    null,
  );
  // An unrelated sheet's copy does not count, but an equivalent one does.
  assert.equal(
    completedAt(attempt("adobe", "two-sum", 10), attempt("google", "lru-cache", 20)),
    null,
  );
  assert.equal(
    completedAt(attempt("google", "two-sum", 30), attempt("adobe", "lru-cache", 20)),
    30,
  );
  // Solving a second copy later does not move the date.
  assert.equal(
    completedAt(
      attempt("google", "two-sum", 10),
      attempt("adobe", "two-sum", 90),
      attempt("adobe", "lru-cache", 20),
    ),
    20,
  );
  assert.equal(sheetCompletedAt("adobe", [], [], equivalent), null);
});

test("certificates state the result and use a file name the desktop app accepts", () => {
  const sheet = sheetCertificate({
    name: "Meera Iyer",
    sheetId: "company-adobe",
    sheetTitle: "Adobe Interview Sheet",
    questionCount: 31,
    completedAt: Date.parse("2026-12-24T12:00:00Z"),
  });
  assert.equal(sheet.result, "Solved all 31 problems in Adobe Interview Sheet");
  assert.equal(sheet.date, "24 December 2026");

  const standing = {
    uid: "u",
    solvedCount: 1,
    solvedBefore: 0,
    completed: false,
    score: 0,
    lastSolvedAt: 0,
    rank: 3,
  };
  const event = marathonCertificate("Meera Iyer", marathons[0], standing, 12);
  assert.equal(event.result, "Rank 3 of 12, with 1 problem solved during the event");
  assert.match(
    marathonCertificate("Meera Iyer", marathons[0], { ...standing, solvedBefore: 2 }, 12).result,
    /during the event, and 2 before it$/,
  );
  for (const { fileName } of [sheet, event]) assert.match(fileName, /^[a-z0-9-]{1,80}$/);
});
