import assert from "node:assert/strict";
import test from "node:test";
import { navigationForRole } from "./navigation.js";

const labels = (role) => navigationForRole(role).map(({ label }) => label);

test("guest navigation contains the questions bank, leaderboard, and settings", () => {
  assert.deepEqual(labels("guest"), ["Questions bank", "Leaderboard", "Settings"]);
});

test("member navigation contains the questions bank, leaderboard, and settings", () => {
  assert.deepEqual(labels("member"), ["Questions bank", "Leaderboard", "Settings"]);
});

test("admin navigation adds the admin destination before settings", () => {
  assert.deepEqual(labels("admin"), ["Questions bank", "Leaderboard", "Admin", "Settings"]);
});
