import assert from "node:assert/strict";
import test from "node:test";
import { mergeSubmissionRanges } from "./submissionHistory.ts";
import type { Submission } from "../types/models.ts";

function submission(id: string): Submission {
  return {
    id,
    uid: "student",
    weekId: "week-1",
    questionId: "question-1",
    language: "python",
    status: "ACCEPTED",
  };
}

test("submission date range results are deduplicated by document ID", () => {
  const shared = submission("shared");
  const recent = submission("recent");
  const legacy = submission("legacy");

  assert.deepEqual(mergeSubmissionRanges([shared, recent], [shared, legacy]), [
    shared,
    recent,
    legacy,
  ]);
});
