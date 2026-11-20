import assert from "node:assert/strict";
import test from "node:test";
import type { ProgrammingLanguage } from "../../types/models.ts";
import { collectDraftChanges } from "./draftSync.ts";

function codeMap(
  values: Partial<Record<ProgrammingLanguage, string | null>>,
): (language: ProgrammingLanguage) => string | null {
  return (language) => values[language] ?? null;
}

const noLegacy = () => false;

test("only languages whose text differs from the saved baseline are returned", () => {
  const result = collectDraftChanges({
    languages: ["python", "rust", "java"],
    baseline: { python: "saved python", rust: "fn main() {}", java: "class Main {}" },
    codeFor: codeMap({ python: "edited python", rust: "fn main() {}", java: null }),
    isLegacy: noLegacy,
    maxLength: 60_000,
  });
  assert.deepEqual(result.changes, { python: "edited python" });
  assert.deepEqual(result.oversize, []);
});

test("an unchanged starter baseline produces no write", () => {
  const result = collectDraftChanges({
    languages: ["cpp"],
    baseline: { cpp: "class Solution {};" },
    codeFor: codeMap({ cpp: "class Solution {};" }),
    isLegacy: noLegacy,
    maxLength: 60_000,
  });
  assert.deepEqual(result.changes, {});
});

test("text longer than the limit is reported as oversize, not returned", () => {
  const result = collectDraftChanges({
    languages: ["javascript"],
    baseline: {},
    codeFor: codeMap({ javascript: "x".repeat(11) }),
    isLegacy: noLegacy,
    maxLength: 10,
  });
  assert.deepEqual(result.changes, {});
  assert.deepEqual(result.oversize, ["javascript"]);
});

test("legacy stdin programs are never saved", () => {
  const result = collectDraftChanges({
    languages: ["python"],
    baseline: {},
    codeFor: codeMap({ python: "def main():\n    pass" }),
    isLegacy: () => true,
    maxLength: 60_000,
  });
  assert.deepEqual(result.changes, {});
  assert.deepEqual(result.oversize, []);
});
