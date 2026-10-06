import assert from "node:assert/strict";
import test from "node:test";
import { navigationForRole } from "./navigation.js";

const labels = (role) => navigationForRole(role).map(({ label }) => label);

test("guest navigation contains weekly questions, leaderboard, and settings", () => {
  assert.deepEqual(labels("guest"), ["Weekly Questions", "Leaderboard", "Settings"]);
});

test("member navigation contains weekly questions, leaderboard, and settings", () => {
  assert.deepEqual(labels("member"), ["Weekly Questions", "Leaderboard", "Settings"]);
});

test("admin navigation adds the admin destination before settings", () => {
  assert.deepEqual(labels("admin"), ["Weekly Questions", "Leaderboard", "Admin", "Settings"]);
});
