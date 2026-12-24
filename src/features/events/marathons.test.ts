import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import type { Attempt } from "../../types/models";
import {
  earnsMarathonBadge,
  isMarathonParticipant,
  marathonDates,
  marathonPhase,
  marathons,
  marathonTiming,
  rankMarathon,
} from "./marathons.ts";

const adobe = marathons.find(({ id }) => id === "marathon-adobe-2026-12")!;
const at = (value: string) => Date.parse(value);
let nextQuestion = 0;

function solve(uid: string, solvedAt: string | null, extra: Partial<Attempt> = {}): Attempt {
  return {
    id: `${uid}-${nextQuestion}`,
    uid,
    weekId: adobe.sheetId,
    questionId: `q${nextQuestion++}`,
    solvedAt: solvedAt ? new Date(solvedAt) : null,
    failedSubmissions: 0,
    score: 10,
    status: solvedAt ? "solved" : "in_progress",
    language: "python",
    ...extra,
  };
}

test("every marathon has a unique ID, a catalog sheet and a valid range", async () => {
  const catalog = JSON.parse(await readFile("src/data/companyQuestionPacks.json", "utf8"));
  const sheetIds = catalog.map((pack: { id: string }) => pack.id);
  assert.equal(new Set(marathons.map(({ id }) => id)).size, marathons.length);
  for (const marathon of marathons) {
    assert.ok(sheetIds.includes(marathon.sheetId), marathon.id);
    assert.ok(marathon.startsAt < marathon.endsAt, marathon.id);
  }
});

test("the Adobe marathon runs from 18 December to the end of 7 January, India time", () => {
  assert.equal(marathonPhase(adobe, at("2026-12-17T23:59:59+05:30")), "upcoming");
  assert.equal(marathonPhase(adobe, at("2026-12-18T00:00:00+05:30")), "live");
  assert.equal(marathonPhase(adobe, at("2027-01-07T23:59:59+05:30")), "live");
  assert.equal(marathonPhase(adobe, at("2027-01-08T00:00:00+05:30")), "ended");
  assert.match(marathonDates(adobe), /18 Dec 2026.*7 Jan 2027/);
});

test("timing counts days, then hours", () => {
  assert.equal(marathonTiming(adobe, at("2026-12-16T00:00:00+05:30")), "Starts in 2 days");
  assert.equal(marathonTiming(adobe, at("2026-12-25T00:00:00+05:30")), "Ends in 14 days");
  assert.equal(marathonTiming(adobe, at("2027-01-07T23:30:00+05:30")), "Ends in 1 hour");
  assert.equal(marathonTiming(adobe, at("2027-01-09T00:00:00+05:30")), "Ended");
});

test("solves before the marathon are counted apart, and later ones are ignored", () => {
  const shared = { questionId: "shared" };
  const standings = rankMarathon(
    [
      solve("a", "2026-12-17T23:59:59+05:30"),
      solve("a", "2026-12-18T00:00:00+05:30"),
      solve("a", "2027-01-08T00:00:00+05:30"),
      // A problem solved on another sheet before, then again here, counts once: during.
      solve("a", "2026-11-01T10:00:00+05:30", { ...shared, weekId: "company-google" }),
      solve("a", "2026-12-20T10:00:00+05:30", shared),
      solve("a", "2026-12-21T10:00:00+05:30", { ...shared, weekId: "company-amazon" }),
      solve("b", null),
      solve("c", "2026-12-01T10:00:00+05:30"),
    ],
    adobe,
    31,
  );
  assert.deepEqual(standings, [
    {
      uid: "a",
      solvedCount: 2,
      solvedBefore: 1,
      completed: false,
      score: 20,
      lastSolvedAt: at("2026-12-20T10:00:00+05:30"),
      rank: 1,
    },
    {
      uid: "c",
      solvedCount: 0,
      solvedBefore: 1,
      completed: false,
      score: 0,
      lastSolvedAt: null,
      rank: 2,
    },
  ]);
  assert.deepEqual(standings.map(isMarathonParticipant), [true, false]);
});

test("the winner and everyone who finished the sheet earn the badge", () => {
  const during = "2026-12-20T10:00:00+05:30";
  const before = "2026-12-01T10:00:00+05:30";
  const standings = rankMarathon(
    [
      solve("winner", during, { questionId: "one" }),
      solve("winner", during, { questionId: "two" }),
      solve("finisher", during, { questionId: "one" }),
      solve("finisher", before, { questionId: "two" }),
      solve("finisher", before, { questionId: "three" }),
      solve("other", during, { questionId: "one" }),
      solve("late", during, { questionId: "one" }),
      solve("late", before, { questionId: "two" }),
      solve("late", "2027-01-08T00:00:00+05:30", { questionId: "three" }),
    ],
    adobe,
    3,
  );
  const earners = (phase: "live" | "ended") =>
    standings.filter((entry) => earnsMarathonBadge(entry, phase)).map(({ uid }) => uid);
  assert.deepEqual(earners("live"), ["finisher"]);
  assert.deepEqual(earners("ended"), ["winner", "finisher"]);
});

test("nobody wins a marathon without a solve during it", () => {
  const standings = rankMarathon([solve("a", "2026-12-01T10:00:00+05:30")], adobe, 31);
  assert.equal(earnsMarathonBadge(standings[0], "ended"), false);
});

test("most solved wins, and a tie goes to whoever got there first", () => {
  const standings = rankMarathon(
    [
      solve("late", "2026-12-19T10:00:00+05:30"),
      solve("late", "2026-12-22T10:00:00+05:30"),
      solve("early", "2026-12-20T10:00:00+05:30"),
      solve("early", "2026-12-21T10:00:00+05:30"),
      solve("points", "2026-12-18T10:00:00+05:30", { score: 50 }),
    ],
    adobe,
    31,
  );
  assert.deepEqual(
    standings.map(({ uid, rank }) => [uid, rank]),
    [
      ["early", 1],
      ["late", 2],
      ["points", 3],
    ],
  );
});
