import assert from "node:assert/strict";
import test from "node:test";
import { formatConstraint, formatParameters, statementText } from "./problemText.ts";

test("constraints use real comparison signs and powers", () => {
  assert.equal(formatConstraint("-10^5 <= nums[i] <= 2^31 - 1"), "-10⁵ ≤ nums[i] ≤ 2³¹ - 1");
  assert.equal(formatConstraint("s[0] is '1'"), "s[0] is '1'");
});

test("the shared harness note is dropped and the rest of the statement is kept", () => {
  assert.equal(
    statementText(
      "Return the sum.\n\nImplement the requested function in the solution editor. Inputs are passed as function parameters and the returned value is checked against the test cases.",
    ),
    "Return the sum.",
  );
  assert.equal(statementText("Return the sum."), "Return the sum.");
});

test("inputs are labelled by parameter and unparsable input is left alone", () => {
  const signature = {
    mode: "function" as const,
    className: "Solution",
    parameters: [
      { name: "nums", type: "integer[]" },
      { name: "k", type: "integer" },
    ],
    returnType: "integer",
  };
  assert.equal(formatParameters("[[1,2],3]", signature), "nums = [1,2]\nk = 3");
  assert.equal(formatParameters("1 2", signature), "1 2");
});
