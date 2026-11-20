import assert from "node:assert/strict";
import test from "node:test";
import {
  attemptDraftsProblem,
  maxAttemptDraftLength,
  sanitizeAttemptDrafts,
} from "./attemptDrafts.ts";

test("stored drafts keep only supported languages with text within the limit", () => {
  const drafts = sanitizeAttemptDrafts({
    python: "print(1)",
    go: "package main",
    java: 42,
    cpp: "x".repeat(maxAttemptDraftLength + 1),
    rust: "fn main() {}",
  });
  assert.deepEqual(drafts, { python: "print(1)", rust: "fn main() {}" });
});

test("a missing or malformed drafts field reads as no drafts", () => {
  assert.deepEqual(sanitizeAttemptDrafts(undefined), {});
  assert.deepEqual(sanitizeAttemptDrafts(null), {});
  assert.deepEqual(sanitizeAttemptDrafts(["python"]), {});
});

test("a draft at the limit is accepted and one character more is refused", () => {
  assert.equal(attemptDraftsProblem({ python: "x".repeat(maxAttemptDraftLength) }), null);
  assert.match(
    attemptDraftsProblem({ python: "x".repeat(maxAttemptDraftLength + 1) }) ?? "",
    /60000 characters/,
  );
});

test("unknown languages and non-text drafts are refused before a save", () => {
  assert.match(attemptDraftsProblem({ go: "x" }) ?? "", /Unknown draft language: go/);
  assert.match(attemptDraftsProblem({ Python: "x" }) ?? "", /Unknown draft language: Python/);
  assert.match(attemptDraftsProblem({ python: 1 }) ?? "", /must be text/);
});
