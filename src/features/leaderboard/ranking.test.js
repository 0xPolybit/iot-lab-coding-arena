import assert from "node:assert/strict";
import test from "node:test";
import {
  filterLeaderboardStandings,
  rankLeaderboardAttempts,
  selectLeaderboardWeek,
} from "./ranking.js";

const startedAt = new Date("2026-10-01T10:00:00.000Z");

function attempt(uid, questionId, elapsedMinutes, failedSubmissions = 0, status = "solved") {
  const solvedAt =
    status === "solved" ? new Date(startedAt.getTime() + elapsedMinutes * 60_000) : null;
  return {
    uid,
    weekId: "week-1",
    questionId,
    startedAt,
    solvedAt,
    score: status === "solved" ? 100 : 0,
    scoreAt: solvedAt,
    failedSubmissions,
    status,
    language: "python",
  };
}

function profile(uid, displayName, role = "guest") {
  return { uid, displayName, photoURL: null, role, updatedAt: startedAt };
}

test("ranks total points first, then shorter elapsed time", () => {
  const attempts = [
    attempt("more-solved", "a", 1),
    attempt("more-solved", "b", 1),
    attempt("low-penalty", "a", 8),
    attempt("high-penalty", "a", 10, 1),
    attempt("late-final", "a", 20),
    attempt("late-final", "b", 10),
    attempt("early-final", "a", 15),
    attempt("early-final", "b", 15),
  ];
  const profiles = new Map([
    ["more-solved", profile("more-solved", "More solved")],
    ["low-penalty", profile("low-penalty", "Low penalty")],
    ["high-penalty", profile("high-penalty", "High penalty")],
    ["late-final", profile("late-final", "Later final solve")],
    ["early-final", profile("early-final", "Earlier final solve")],
  ]);

  const standings = rankLeaderboardAttempts(attempts, profiles, "week-1", 10);

  assert.deepEqual(
    standings.map(({ uid }) => uid),
    ["more-solved", "early-final", "late-final", "low-penalty", "high-penalty"],
  );
  assert.equal(standings[0].solvedCount, 2);
  assert.equal(standings[0].score, 200);
  assert.equal(standings[3].totalElapsedMs, 8 * 60_000);
});

test("equal scores and elapsed times use stable identity ordering", () => {
  const attempts = [
    attempt("later", "a", 20),
    attempt("earlier-z", "a", 20),
    attempt("earlier-a", "a", 20),
  ];
  const profiles = new Map([
    ["later", profile("later", "Later")],
    ["earlier-z", profile("earlier-z", "Equal")],
    ["earlier-a", profile("earlier-a", "Equal")],
  ]);

  const standings = rankLeaderboardAttempts(attempts, profiles, "week-1", 15);

  assert.deepEqual(
    standings.map(({ uid }) => uid),
    ["earlier-a", "earlier-z", "later"],
  );
});

test("keeps participants with only unsolved attempts at zero solved", () => {
  const standings = rankLeaderboardAttempts(
    [attempt("active", "a", 0, 0, "in_progress")],
    new Map([["active", profile("active", "Active", "member")]]),
    "week-1",
    15,
  );

  assert.equal(standings.length, 1);
  assert.equal(standings[0].solvedCount, 0);
  assert.equal(standings[0].role, "member");
});

test("switches the selected company sheet and falls back to the featured sheet", () => {
  const sheets = [
    {
      id: "previous",
      company: "Riot Games",
      title: "Riot Games Interview Questions",
      status: "published",
    },
    {
      id: "current",
      company: "Google",
      title: "Google Interview Questions",
      status: "published",
    },
  ];

  assert.equal(selectLeaderboardWeek(sheets, "previous").id, "previous");
  assert.equal(selectLeaderboardWeek(sheets, "missing").id, "current");
});

test("filters standings by guest/member role while All keeps every role", () => {
  const standings = [
    { uid: "guest", role: "guest" },
    { uid: "member", role: "member" },
    { uid: "admin", role: "admin" },
  ];

  assert.deepEqual(
    filterLeaderboardStandings(standings, "all").map(({ uid }) => uid),
    ["guest", "member", "admin"],
  );
  assert.deepEqual(
    filterLeaderboardStandings(standings, "member").map(({ uid }) => uid),
    ["member"],
  );
  assert.deepEqual(
    filterLeaderboardStandings(standings, "guest").map(({ uid }) => uid),
    ["guest"],
  );
});

test("overall standings count a problem shared by two sheets once", () => {
  // "two-sum" is one problem in both sheets, so it maps to one key; "b" stays per sheet.
  const sharedKey = (entry) =>
    entry.questionId === "two-sum" ? "two-sum" : `${entry.weekId}/${entry.questionId}`;
  const attempts = [
    { ...attempt("student", "two-sum", 4), weekId: "week-2" },
    { ...attempt("student", "two-sum", 4), weekId: "week-1" },
    attempt("student", "b", 6),
  ];
  const profiles = new Map([["student", profile("student", "Student")]]);

  const [standing] = rankLeaderboardAttempts(attempts, profiles, null, 0, sharedKey);

  assert.equal(standing.score, 200);
  assert.equal(standing.solvedCount, 2);
  assert.equal(standing.totalElapsedMs, 10 * 60_000);
});
