import assert from "node:assert/strict";
import test from "node:test";
import type { AcceptedSolutionSnapshot } from "../../types/models";
import { resolveSolvedSource } from "./acceptedSolutionRestore.ts";

const accepted: AcceptedSolutionSnapshot = {
  submissionId: "submission-1",
  attemptId: "guest~company-test~question-test",
  uid: "guest",
  weekId: "company-test",
  questionId: "question-test",
  language: "python",
  status: "ACCEPTED",
  sourceCode: "class Solution: pass",
  runtimeMs: 15,
  score: 10,
  passedTests: 2,
  totalTests: 2,
  submittedAt: new Date(0),
};

test("the accepted source wins over editable drafts and supplies its saved language", () => {
  assert.deepEqual(
    resolveSolvedSource({ status: "solved", language: "python" }, accepted, {
      python: "stale browser draft",
      javascript: "another draft",
    }),
    { language: "python", sourceCode: "class Solution: pass" },
  );
});

test("a solved legacy attempt restores its saved language draft when no snapshot exists", () => {
  assert.deepEqual(
    resolveSolvedSource({ status: "solved", language: "java" }, null, {
      java: "class Solution {}",
      javascript: "stale browser draft",
    }),
    { language: "java", sourceCode: "class Solution {}" },
  );
});

test("unsolved attempts and solved attempts without a stored source use normal draft fallback", () => {
  assert.equal(
    resolveSolvedSource({ status: "in_progress", language: "python" }, accepted, {}),
    null,
  );
  assert.equal(resolveSolvedSource({ status: "solved", language: "python" }, null, {}), null);
});
