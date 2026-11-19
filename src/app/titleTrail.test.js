import assert from "node:assert/strict";
import test from "node:test";
import { bankTrail, QUESTIONS_BANK_CRUMB, routeTrail } from "./titleTrail.js";

const bank = { label: "Questions bank", to: "/questions" };

test("the questions bank route shows the bank as the current crumb", () => {
  assert.deepEqual(routeTrail("/questions"), [bank]);
  assert.deepEqual(routeTrail("/questions/"), [bank]);
});

test("a company page falls back to the bank until it registers its company", () => {
  assert.deepEqual(routeTrail("/questions/google"), [QUESTIONS_BANK_CRUMB]);
});

test("question workspaces show Question until the question loads", () => {
  assert.deepEqual(routeTrail("/sheet/company-google/question/two-sum"), [
    bank,
    { label: "Question" },
  ]);
  assert.deepEqual(routeTrail("/week/old-week/question/q1/"), [bank, { label: "Question" }]);
});

test("the editor workspace is titled Workspace", () => {
  assert.deepEqual(routeTrail("/arena"), [bank, { label: "Workspace" }]);
});

test("single-page routes show their own name", () => {
  assert.deepEqual(routeTrail("/leaderboard"), [{ label: "Leaderboard" }]);
  assert.deepEqual(routeTrail("/settings"), [{ label: "Settings" }]);
  assert.deepEqual(routeTrail("/admin"), [{ label: "Admin" }]);
});

test("unknown routes show no crumbs, including names that look like object keys", () => {
  assert.deepEqual(routeTrail("/nowhere"), []);
  assert.deepEqual(routeTrail("/constructor"), []);
});

test("bankTrail links the ancestors and leaves the last crumb as the current page", () => {
  assert.deepEqual(
    bankTrail({
      company: "Google",
      companyPath: "/questions/google?sheet=s1",
      title: "Two Sum",
    }),
    [bank, { label: "Google", to: "/questions/google?sheet=s1" }, { label: "Two Sum" }],
  );
  assert.deepEqual(bankTrail({ company: "Google" }), [bank, { label: "Google" }]);
  assert.deepEqual(bankTrail(), [bank]);
});
