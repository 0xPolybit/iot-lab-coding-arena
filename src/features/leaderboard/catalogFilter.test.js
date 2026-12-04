import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { filterAttemptsToCatalog } from "./catalogFilter.js";

const catalog = JSON.parse(
  readFileSync(new URL("../../data/companyQuestionPacks.json", import.meta.url), "utf8"),
);

test("retired Activision 3Sum history is preserved but excluded from current standings", () => {
  const retiredAttempt = {
    uid: "student",
    weekId: "company-activision",
    questionId: "3sum",
    status: "solved",
  };
  const currentAttempt = {
    uid: "student",
    weekId: "company-google",
    questionId: "3sum",
    status: "solved",
  };

  const visibleAttempts = filterAttemptsToCatalog([retiredAttempt, currentAttempt], catalog);

  assert.deepEqual(visibleAttempts, [currentAttempt]);
  assert.equal(retiredAttempt.status, "solved");
});
