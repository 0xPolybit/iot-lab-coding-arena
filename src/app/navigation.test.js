import assert from "node:assert/strict";
import test from "node:test";
import { navigationForRole } from "./navigation.js";

const labels = (role) => navigationForRole(role).map(({ label }) => label);

test("guest navigation contains the Problems Bank, events, leaderboard, and settings", () => {
  assert.deepEqual(labels("guest"), ["Problems Bank", "Events", "Leaderboard", "Settings"]);
});

test("member navigation contains the Problems Bank, events, leaderboard, and settings", () => {
  assert.deepEqual(labels("member"), ["Problems Bank", "Events", "Leaderboard", "Settings"]);
});

test("admin navigation adds the admin destination before settings", () => {
  assert.deepEqual(labels("admin"), [
    "Problems Bank",
    "Events",
    "Leaderboard",
    "Admin",
    "Settings",
  ]);
});

test("navigation shortcuts stay consistent across roles", () => {
  for (const role of ["guest", "member", "admin"]) {
    assert.deepEqual(
      navigationForRole(role)
        .filter((item) => item.shortcut)
        .map((item) => [item.shortcut, item.to]),
      [
        ["Alt+1", "/questions"],
        ["Alt+2", "/events"],
        ["Alt+3", "/leaderboard"],
        ["Alt+4", "/settings"],
      ],
    );
  }
});
