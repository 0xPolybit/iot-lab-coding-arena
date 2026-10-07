import { readFile } from "node:fs/promises";
import { initializeTestEnvironment } from "@firebase/rules-unit-testing";
import "firebase/compat/app";
import "firebase/compat/firestore";

const projectId = "demo-iotlab-coding-arena";
const [host, rawPort] = (process.env.FIRESTORE_EMULATOR_HOST ?? "127.0.0.1:8080").split(":");
if (!["127.0.0.1", "localhost"].includes(host)) {
  throw new Error("Leaderboard fixtures may only be seeded into a local Firestore emulator.");
}

const environment = await initializeTestEnvironment({
  projectId,
  firestore: {
    host,
    port: Number(rawPort ?? 8080),
    rules: await readFile(new URL("../firestore.rules", import.meta.url), "utf8"),
  },
});
const timestamp = (value) => new Date(value);
const profile = (uid, displayName, role) => ({
  uid,
  email: `${uid}@kiit.ac.in`,
  displayName,
  photoURL: null,
  role,
  createdAt: timestamp("2026-10-01T00:00:00.000Z"),
  lastLoginAt: timestamp("2026-10-07T08:00:00.000Z"),
});

try {
  await environment.clearFirestore();
  await environment.withSecurityRulesDisabled(async (context) => {
    const firestore = context.firestore();
    const batch = firestore.batch();
    const participants = [
      ["seed-member-top", "Aarav Mehta", "member"],
      ["seed-guest-riya", "Riya Das", "guest"],
      ["seed-member-dev", "Dev Sen", "member"],
      ["seed-admin", "Lab Administrator", "admin"],
      ["seed-guest-unsolved", "Unsolved Student", "guest"],
    ];

    for (const [uid, displayName, role] of participants) {
      batch.set(firestore.doc(`users/${uid}`), profile(uid, displayName, role));
      batch.set(firestore.doc(`publicProfiles/${uid}`), {
        uid,
        displayName,
        photoURL: null,
        role,
        updatedAt: timestamp("2026-10-07T08:00:00.000Z"),
      });
    }

    batch.set(firestore.doc("weeks/dev-leaderboard"), {
      number: 4,
      title: "Week 4 · Standings Fixture",
      company: "Development Data",
      companyLogoUrl: null,
      description: "Synthetic emulator-only records for leaderboard development.",
      startsAt: timestamp("2026-10-01T00:00:00.000Z"),
      endsAt: timestamp("2026-10-08T00:00:00.000Z"),
      status: "published",
      penaltyMinutes: 10,
      createdBy: "seed-admin",
      createdAt: timestamp("2026-10-01T00:00:00.000Z"),
      updatedAt: timestamp("2026-10-01T00:00:00.000Z"),
    });
    const question = (title, slug, order, difficulty, topics, input, output) => ({
      weekId: "dev-leaderboard",
      title,
      slug,
      description: "Synthetic question used by the local standings fixture.",
      inputFormat: "Development fixture input.",
      outputFormat: "Development fixture output.",
      difficulty,
      topics,
      constraints: ["Development fixture only."],
      examples: [{ input, expectedOutput: output }],
      starterCode: {},
      allowedLanguages: ["python"],
      order,
      points: order === 1 ? 100 : 150,
      timeLimitMs: 1000,
      outputLimitBytes: 1024,
      published: true,
      createdBy: "seed-admin",
      createdAt: timestamp("2026-10-01T00:00:00.000Z"),
      updatedAt: timestamp("2026-10-01T00:00:00.000Z"),
    });
    batch.set(
      firestore.doc("weeks/dev-leaderboard/questions/arrays"),
      question("Array fixture", "array-fixture", 1, "easy", ["arrays"], "1 2", "3"),
    );
    batch.set(
      firestore.doc("weeks/dev-leaderboard/questions/graphs"),
      question("Graph fixture", "graph-fixture", 2, "medium", ["graphs"], "2 1", "1"),
    );

    const addAttempt = (uid, questionId, minutes, failedSubmissions = 0, solved = true) => {
      const startedAt = timestamp("2026-10-07T08:00:00.000Z");
      batch.set(firestore.doc(`attempts/${uid}~dev-leaderboard~${questionId}`), {
        uid,
        weekId: "dev-leaderboard",
        questionId,
        startedAt,
        solvedAt: solved ? new Date(startedAt.getTime() + minutes * 60_000) : null,
        failedSubmissions,
        status: solved ? "solved" : "in_progress",
        language: "python",
        lastHeartbeatAt: new Date(startedAt.getTime() + minutes * 60_000),
        lastSubmissionId: null,
      });
    };

    addAttempt("seed-member-top", "arrays", 6);
    addAttempt("seed-member-top", "graphs", 14, 1);
    addAttempt("seed-guest-riya", "arrays", 10, 1);
    addAttempt("seed-member-dev", "arrays", 20);
    addAttempt("seed-admin", "arrays", 20);
    addAttempt("seed-guest-unsolved", "arrays", 0, 0, false);
    await batch.commit();
  });
  console.log("Seeded synthetic leaderboard records in the local Firestore emulator.");
} finally {
  await environment.cleanup();
}
