import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { describe, it } from "node:test";
import { readFileSync } from "node:fs";
import type { FunctionSignature, ProgrammingLanguage, Question } from "../types/models";
import {
  buildFunctionProgram,
  canonicalExpectedOutput,
  createFunctionStarter,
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

function camelToSnake(name: string): string {
  return name
    .replace(/([a-z0-9])([A-Z])/g, "$1_$2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1_$2")
    .toLowerCase();
}

function snakeToCamel(name: string): string {
  return name.replace(/_+([a-zA-Z0-9])/g, (_, character: string) => character.toUpperCase());
}

function methodNameFor(signature: FunctionSignature, language: ProgrammingLanguage): string {
  const name = signature.methodName ?? "solve";
  if (language === "rust") return camelToSnake(name);
  if (language === "python") return name;
  return snakeToCamel(name);
}

function javascriptCallName(snippet: string, signature: FunctionSignature): string {
  if (/\bclass\s+Solution\b/.test(snippet))
    return `solution.${methodNameFor(signature, "javascript")}`;
  const declared =
    /\b(?:var|let|const)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:async\s*)?function\b/.exec(snippet)?.[1] ??
    /\bfunction\s+([A-Za-z_$][\w$]*)\s*\(/.exec(snippet)?.[1];
  return declared ?? methodNameFor(signature, "javascript");
}

function expectedCall(
  snippet: string,
  signature: FunctionSignature,
  language: ProgrammingLanguage,
): string {
  if (language === "javascript") return javascriptCallName(snippet, signature);
  if (language === "rust") {
    const name = methodNameFor(signature, language);
    const hasReceiver = new RegExp(`fn\\s+${name}\\s*\\(\\s*&(?:mut\\s+)?self\\b`).test(snippet);
    return hasReceiver ? `solution.${name}` : `Solution::${name}`;
  }
  return `solution.${methodNameFor(signature, language)}`;
}

function allQuestions() {
  return packs.flatMap((pack) => pack.questions.map((question) => ({ pack, question })));
}

describe("company question function harness", () => {
  it("provides function signatures and adapts every company fixture", () => {
    let checked = 0;
    let questionCount = 0;
    for (const pack of packs) {
      for (const question of pack.questions) {
        questionCount += 1;
        assert.ok(question.functionSignature, `${pack.company}/${question.id} has a signature`);
        assert.ok(
          question.functionSignature.methodName,
          `${pack.company}/${question.id} has a LeetCode method name`,
        );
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

  it("uses the exact LeetCode snippet and calls its real method name", () => {
    let snippetCount = 0;
    for (const { pack, question } of allQuestions()) {
      const signature = question.functionSignature!;
      for (const language of languages) {
        const snippet = question.starterSnippets?.[language];
        if (!snippet) continue;
        snippetCount += 1;
        assert.equal(
          starterForQuestion(question, language),
          snippet,
          `${pack.company}/${question.id} ${language} starter is the exact LeetCode snippet`,
        );
        const program = buildFunctionProgram(snippet, signature, language);
        assert.ok(
          program.includes(`${expectedCall(snippet, signature, language)}(`),
          `${pack.company}/${question.id} ${language} driver calls ${expectedCall(snippet, signature, language)}`,
        );
        if (language === "rust" && !/\bstruct\s+Solution\b/.test(snippet)) {
          assert.equal(
            program.match(/\bstruct\s+Solution;/g)?.length,
            1,
            `${pack.company}/${question.id} rust prelude adds struct Solution exactly once`,
          );
        }
      }
    }
    // The catalog should be overwhelmingly backed by real LeetCode editor data.
    assert.ok(snippetCount >= 1500, `checked ${snippetCount} LeetCode snippets`);
  });

  it("keeps generated starters and drivers on the method name when no snippet exists", () => {
    const solution = {
      id: "function-fixture",
      weekId: "company-fixture",
      functionSignature: {
        mode: "function" as const,
        className: "Solution",
        methodName: "twoSum",
        parameters: [
          { name: "nums", type: "integer[]" },
          { name: "target", type: "integer" },
        ],
        returnType: "integer[]",
      },
      starterCode: {},
    } as unknown as Question;
    const signature = solution.functionSignature as FunctionSignature;
    const names: Record<ProgrammingLanguage, string> = {
      python: "twoSum",
      javascript: "twoSum",
      cpp: "twoSum",
      java: "twoSum",
      rust: "two_sum",
    };
    for (const language of languages) {
      const starter = starterForQuestion(solution, language);
      assert.match(starter, new RegExp(names[language]));
      assert.doesNotMatch(starter, /\bsolve\b/);
      const program = buildFunctionProgram(starter, signature, language);
      assert.ok(
        program.includes(`${expectedCall(starter, signature, language)}(`),
        `${language} driver calls ${names[language]}`,
      );
    }
  });

  it("handles both LeetCode JavaScript snippet shapes", () => {
    const signature: FunctionSignature = {
      mode: "function",
      className: "Solution",
      methodName: "twoSum",
      parameters: [
        { name: "nums", type: "integer[]" },
        { name: "target", type: "integer" },
      ],
      returnType: "integer[]",
    };
    const functionSnippet = "var twoSum = function(nums, target) {\n    \n};";
    assert.equal(createFunctionStarter(signature, "javascript", functionSnippet), functionSnippet);
    const functionProgram = buildFunctionProgram(functionSnippet, signature, "javascript");
    assert.ok(functionProgram.includes("const _result = twoSum(nums, target);"));
    assert.doesNotMatch(functionProgram, /new Solution\(\)/);

    const classSnippet = "class Solution {\n  twoSum(nums, target) {\n    \n  }\n}";
    assert.equal(createFunctionStarter(signature, "javascript", classSnippet), classSnippet);
    const classProgram = buildFunctionProgram(classSnippet, signature, "javascript");
    assert.ok(classProgram.includes("const solution = new Solution();"));
    assert.ok(classProgram.includes("const _result = solution.twoSum(nums, target);"));
  });

  it("runs the in-place merge and fractional median wrappers against catalog fixtures", () => {
    const mergeSource = `var merge = function(nums1, m, nums2, n) {
      let left = m - 1, right = n - 1, write = m + n - 1;
      while (right >= 0) nums1[write--] = left >= 0 && nums1[left] > nums2[right]
        ? nums1[left--] : nums2[right--];
    };`;
    const medianSource = `var findMedianSortedArrays = function(nums1, nums2) {
      const values = [...nums1, ...nums2].sort((a, b) => a - b);
      const middle = Math.floor(values.length / 2);
      return values.length % 2 ? values[middle] : (values[middle - 1] + values[middle]) / 2;
    };`;

    const mergeQuestions = allQuestions().filter(
      ({ question }) => question.id === "merge-sorted-array",
    );
    const medianQuestions = allQuestions().filter(
      ({ question }) => question.id === "median-of-two-sorted-arrays",
    );
    assert.equal(mergeQuestions.length, 7);
    assert.equal(medianQuestions.length, 5);

    for (const { pack, question } of mergeQuestions) {
      const signature = question.functionSignature!;
      assert.equal(signature.returnType, "void", `${pack.company} merge is in-place`);
      const fixture = question.judgeTests[0];
      const program = buildFunctionProgram(mergeSource, signature, "javascript");
      const output = execFileSync(process.execPath, ["-e", program], {
        input: encodeFunctionInput(fixture.input, signature),
        encoding: "utf8",
      });
      assert.deepEqual(JSON.parse(output), JSON.parse(fixture.expectedOutput));
    }

    for (const { pack, question } of medianQuestions) {
      const signature = question.functionSignature!;
      assert.equal(signature.returnType, "double", `${pack.company} median supports fractions`);
      const fixture = [...question.examples, ...question.judgeTests].find(
        ({ expectedOutput }) => Number.isInteger(JSON.parse(expectedOutput)) === false,
      );
      assert.ok(fixture, `${pack.company} includes a fractional median fixture`);
      const program = buildFunctionProgram(medianSource, signature, "javascript");
      const output = execFileSync(process.execPath, ["-e", program], {
        input: encodeFunctionInput(fixture.input, signature),
        encoding: "utf8",
      });
      assert.equal(JSON.parse(output), JSON.parse(fixture.expectedOutput));
    }
  });

  it("encodes null holes in tree inputs as tokens so the count matches the stream", () => {
    const signature: FunctionSignature = {
      mode: "function",
      className: "Solution",
      methodName: "maxDepth",
      parameters: [{ name: "root", type: "TreeNode" }],
      returnType: "integer",
    };
    // Heap slots: [1, null, 2, <hole>, <hole>, 3]. The holes sit under the null and encode as "x".
    const encoded = encodeFunctionInput("[[1,null,2,3]]", signature);
    assert.equal(encoded, "6 1 x 2 x x 3\n");

    // The Python harness reads the leading count, then exactly that many node tokens.
    const [count, ...nodeTokens] = encoded.trim().split(/\s+/);
    assert.equal(nodeTokens.length, Number(count));
  });

  it("reads C++ double and long parameters through the string token reader", () => {
    const signature: FunctionSignature = {
      mode: "function",
      className: "Solution",
      methodName: "solve",
      parameters: [
        { name: "limit", type: "long" },
        { name: "rates", type: "double[]" },
      ],
      returnType: "double",
    };
    const program = buildFunctionProgram("class Solution {};", signature, "cpp");
    assert.match(program, /long long limit = stoll\(_next\(""\)\);/);
    assert.match(program, /return stod\(_next\(""\)\);/);
    // _next takes a string, so passing the numeric cursor does not compile.
    assert.doesNotMatch(program, /_next\(_input\)/);
  });
});
