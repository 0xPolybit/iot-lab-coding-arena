import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { readFileSync } from "node:fs";
import type { FunctionSignature, ProgrammingLanguage, Question } from "../types/models";
import {
  buildFunctionProgram,
  canonicalExpectedOutput,
  encodeFunctionInput,
  starterForQuestion,
} from "./functionRunner.ts";

const languages: ProgrammingLanguage[] = ["python", "javascript", "cpp", "java", "rust"];
const packs = JSON.parse(
  readFileSync(new URL("../data/companyQuestionPacks.json", import.meta.url), "utf8"),
) as {
  company: string;
  questions: (Question & { judgeTests: { input: string; expectedOutput: string }[] })[];
}[];

describe("company question function harness", () => {
  it("provides function signatures and adapts every company fixture", () => {
    let checked = 0;
    let questionCount = 0;
    for (const pack of packs) {
      for (const question of pack.questions) {
        questionCount += 1;
        assert.ok(question.functionSignature, `${pack.company}/${question.id} has a signature`);
        const fixtures = [
          ...question.examples,
          ...question.judgeTests.map(({ input, expectedOutput }) => ({ input, expectedOutput })),
        ];
        assert.ok(fixtures.length > 0, `${pack.company}/${question.id} has fixtures`);
        for (const fixture of fixtures) {
          assert.ok(encodeFunctionInput(fixture.input, question.functionSignature).endsWith("\n"));
          assert.doesNotThrow(() =>
            JSON.parse(
              canonicalExpectedOutput(fixture.expectedOutput, question.functionSignature!),
            ),
          );
          checked += 1;
        }
      }
    }
    // Every question must contribute at least a sample and a judge fixture.
    assert.ok(checked >= questionCount * 2);
  });

  it("builds an editable function template and adapter for every compiler", () => {
    const solution = {
      id: "function-fixture",
      weekId: "company-fixture",
      functionSignature: {
        mode: "function" as const,
        className: "Solution",
        methodName: "solve",
        parameters: [
          { name: "nums", type: "integer[]" },
          { name: "target", type: "integer" },
        ],
        returnType: "integer[]",
      },
      starterCode: {},
    } as unknown as Question;
    const signature = solution.functionSignature as FunctionSignature;
    for (const language of languages) {
      const starter = starterForQuestion(solution, language);
      assert.match(starter, /solve/);
      assert.match(buildFunctionProgram(starter, signature, language), /Solution/);
    }
  });
});
