import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { after, before, beforeEach, test } from "node:test";
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
} from "@firebase/rules-unit-testing";
import firebase from "firebase/compat/app";
import "firebase/compat/firestore";

const serverTimestamp = () => firebase.firestore.FieldValue.serverTimestamp();
const initialAdminUid = "first-admin";
const initialAdminEmail = "24052392@kiit.ac.in";
const catalogSheetId = "company-google";
const catalogQuestionId = "two-sum";
const pointsByDifficulty = { easy: 10, medium: 30, hard: 50 };
const catalog = JSON.parse(await readFile("src/data/companyQuestionPacks.json", "utf8"));

function catalogQuestion(weekId, questionId) {
  const question = catalog
    .find((pack) => pack.id === weekId)
    ?.questions.find((item) => item.id === questionId);
  assert.ok(question, `Missing catalog question ${weekId}/${questionId}`);
  return question;
}

function catalogQuestionPoints(weekId, questionId) {
  return pointsByDifficulty[catalogQuestion(weekId, questionId).difficulty];
}

function catalogQuestionTotalTests(weekId, questionId) {
  const question = catalogQuestion(weekId, questionId);
  return question.examples.length + question.judgeTests.length;
}

const catalogQuestionPointsValue = catalogQuestionPoints(catalogSheetId, catalogQuestionId);

function doc(parent, ...segments) {
  if (segments.length === 0) return parent.doc();
  if (segments.length === 1 && typeof parent.doc === "function" && parent.type !== "firestore") {
    return parent.doc(segments[0]);
  }
  return parent.doc(segments.join("/"));
}

function collection(firestore, path) {
  return firestore.collection(path);
}

function getDoc(reference) {
  return reference.get();
}

function setDoc(reference, data) {
  return reference.set(data);
}

function updateDoc(reference, data) {
  return reference.update(data);
}

function writeBatch(firestore) {
  return firestore.batch();
}

const projectId = "demo-iotlab-coding-arena";

let testEnv;

function kiitContext(uid, email = `${uid}@kiit.ac.in`) {
  const authenticatedEmail = email.includes("@") ? email : `${uid}@kiit.ac.in`;
  return testEnv.authenticatedContext(uid, {
    email: authenticatedEmail,
    email_verified: true,
    firebase: {
      sign_in_provider: "google.com",
      identities: { "google.com": [uid] },
    },
  });
}

async function seedProfile(firestore, uid, role, email = `${uid}@kiit.ac.in`) {
  const profile = {
    uid,
    email,
    displayName: uid,
    photoURL: null,
    role,
    createdAt: serverTimestamp(),
    lastLoginAt: serverTimestamp(),
  };
  const batch = writeBatch(firestore);
  batch.set(doc(firestore, "users", uid), profile);
  batch.set(doc(firestore, "publicProfiles", uid), {
    uid,
    displayName: uid,
    photoURL: null,
    role,
    updatedAt: serverTimestamp(),
  });
  await batch.commit();
}

function bootstrapBatch(firestore, uid = initialAdminUid, email = initialAdminEmail) {
  const batch = writeBatch(firestore);
  batch.update(doc(firestore, "users", uid), { role: "admin" });
  batch.set(doc(firestore, "publicProfiles", uid), {
    uid,
    displayName: uid,
    photoURL: null,
    role: "admin",
    updatedAt: serverTimestamp(),
  });
  batch.set(doc(firestore, "system", "bootstrap"), {
    initialized: true,
    adminUid: uid,
    adminEmail: email,
    initializedAt: serverTimestamp(),
  });
  return batch;
}

function seedReleaseDocument(version = "0.2.0") {
  return testEnv.withSecurityRulesDisabled(async (context) => {
    await setDoc(doc(context.firestore(), "system", "release"), {
      version,
      updatedAt: serverTimestamp(),
    });
  });
}

before(async () => {
  testEnv = await initializeTestEnvironment({
    projectId,
    firestore: { rules: await readFile("firestore.rules", "utf8") },
  });
});

beforeEach(async () => {
  await testEnv.clearFirestore();
  await testEnv.withSecurityRulesDisabled(async (context) => {
    const firestore = context.firestore();
    await Promise.all([
      seedProfile(firestore, "guest", "guest"),
      seedProfile(firestore, "member", "member"),
      seedProfile(firestore, "admin", "admin"),
      seedProfile(firestore, "target", "guest"),
      seedProfile(firestore, initialAdminUid, "guest", initialAdminEmail),
      setDoc(doc(firestore, "users", "legacy"), {
        uid: "legacy",
        email: "legacy@kiit.ac.in",
        displayName: "Legacy Student",
        photoURL: null,
        createdAt: new Date("2025-01-01T00:00:00.000Z"),
        updatedAt: serverTimestamp(),
      }),
      setDoc(doc(firestore, "publicProfiles", "legacy"), {
        uid: "legacy",
        displayName: "Legacy Student",
        photoURL: null,
        role: "guest",
        updatedAt: serverTimestamp(),
      }),
      setDoc(doc(firestore, "users", "legacy-audit"), {
        uid: "legacy-audit",
        email: "legacy-audit@kiit.ac.in",
        displayName: "Legacy Audit Student",
        photoURL: null,
        role: "member",
        roleChangeAuditId: "abcdefghijklmnopqrst",
        createdAt: new Date("2025-01-01T00:00:00.000Z"),
        lastLoginAt: new Date("2025-01-01T00:00:00.000Z"),
      }),
      setDoc(doc(firestore, "publicProfiles", "legacy-audit"), {
        uid: "legacy-audit",
        displayName: "Legacy Audit Student",
        photoURL: null,
        role: "member",
        updatedAt: serverTimestamp(),
      }),
    ]);
  });
});

after(async () => {
  await testEnv.cleanup();
});

test("unauthenticated users cannot read Firestore documents", async () => {
  const firestore = testEnv.unauthenticatedContext().firestore();
  await assertFails(getDoc(doc(firestore, "users", "guest")));
});

test("gmail.com accounts are rejected", async () => {
  const firestore = testEnv
    .authenticatedContext("gmail", { email: "student@gmail.com", email_verified: true })
    .firestore();
  await assertFails(getDoc(doc(firestore, "users", "guest")));
});

test("other university accounts are rejected", async () => {
  const firestore = testEnv
    .authenticatedContext("iit", { email: "student@iit.ac.in", email_verified: true })
    .firestore();
  await assertFails(getDoc(doc(firestore, "users", "guest")));
});

test("unverified KIIT accounts are rejected", async () => {
  const firestore = testEnv
    .authenticatedContext("unverified", { email: "student@kiit.ac.in", email_verified: false })
    .firestore();
  await assertFails(getDoc(doc(firestore, "users", "guest")));
});

test("verified KIIT accounts authenticated with a non-Google provider are rejected", async () => {
  const firestore = testEnv
    .authenticatedContext("password-kiit", {
      email: "student@kiit.ac.in",
      email_verified: true,
      firebase: {
        sign_in_provider: "password",
        identities: { email: ["student@kiit.ac.in"] },
      },
    })
    .firestore();
  await assertFails(getDoc(doc(firestore, "users", "guest")));
});

test("compact leaderboard snapshots are bounded, admin-published and readable by KIIT users", async () => {
  const admin = kiitContext("admin").firestore();
  const guest = kiitContext("guest").firestore();
  const metadata = {
    id: "overall",
    scopeId: "overall",
    schemaVersion: 1,
    generation: "test-generation-1",
    participantCount: 1,
    sheetIds: [catalogSheetId],
    updatedAt: serverTimestamp(),
  };
  const entry = {
    uid: "guest",
    displayName: "Guest",
    photoURL: null,
    role: "guest",
    questionStats: [],
    sheetRanks: { [catalogSheetId]: 1 },
    updatedAt: serverTimestamp(),
  };

  await assertSucceeds(setDoc(doc(admin, "leaderboards", "overall"), metadata));
  await assertSucceeds(
    setDoc(
      doc(admin, "leaderboards", "overall/generations/test-generation-1/entries/guest"),
      entry,
    ),
  );
  await assertSucceeds(getDoc(doc(guest, "leaderboards", "overall")));
  await assertSucceeds(
    getDoc(doc(guest, "leaderboards", "overall/generations/test-generation-1/entries/guest")),
  );
  await assertFails(
    setDoc(doc(guest, "leaderboards", "overall"), {
      ...metadata,
      updatedAt: serverTimestamp(),
    }),
  );
  await assertFails(
    setDoc(doc(admin, "leaderboards", "overall/generations/test-generation-2/entries/guest"), {
      ...entry,
      questionStats: Array.from({ length: 1001 }, () => ({})),
      updatedAt: serverTimestamp(),
    }),
  );
});

test("only an admin can save a marathon winner, and every KIIT user can read it", async () => {
  const path = "marathon-adobe-2026-12/entries/guest";
  const winner = {
    uid: "guest",
    weekId: "marathon-adobe-2026-12",
    displayName: "Guest",
    photoURL: null,
    score: 310,
    solvedCount: 15,
    rank: 1,
    updatedAt: serverTimestamp(),
  };
  const admin = kiitContext("admin").firestore();
  const guest = kiitContext("guest").firestore();
  await assertFails(setDoc(doc(guest, "leaderboards", path), winner));
  await assertSucceeds(setDoc(doc(admin, "leaderboards", path), winner));
  await assertSucceeds(collection(guest, "leaderboards/marathon-adobe-2026-12/entries").get());
});

test("KIIT guests can create only a guest profile", async () => {
  const firestore = kiitContext("new-guest").firestore();
  const profileBatch = writeBatch(firestore);
  profileBatch.set(doc(firestore, "users", "new-guest"), {
    uid: "new-guest",
    email: "new-guest@kiit.ac.in",
    displayName: "New Guest",
    photoURL: null,
    role: "guest",
    createdAt: serverTimestamp(),
    lastLoginAt: serverTimestamp(),
  });
  profileBatch.set(doc(firestore, "publicProfiles", "new-guest"), {
    uid: "new-guest",
    displayName: "New Guest",
    photoURL: null,
    role: "guest",
    updatedAt: serverTimestamp(),
  });
  await assertSucceeds(profileBatch.commit());
});

test("KIIT users can read safe public profiles without listing private user profiles", async () => {
  const firestore = kiitContext("guest").firestore();
  await assertSucceeds(firestore.collection("publicProfiles").get());
  await assertFails(firestore.collection("users").get());
});

test("KIIT members are authorized from their Firestore profile role", async () => {
  const firestore = kiitContext("member").firestore();
  await assertSucceeds(getDoc(doc(firestore, "users", "member")));
  await assertSucceeds(getDoc(doc(firestore, "publicProfiles", "member")));
});

test("KIIT admins can read user profiles and list attempts", async () => {
  const firestore = kiitContext("admin").firestore();
  await assertSucceeds(getDoc(doc(firestore, "users", "target")));
  await assertSucceeds(firestore.collection("attempts").get());
});

test("a guest cannot change their own role to admin", async () => {
  const firestore = kiitContext("guest").firestore();
  await assertFails(updateDoc(doc(firestore, "users", "guest"), { role: "admin" }));
});

test("a member cannot change their own role to admin", async () => {
  const firestore = kiitContext("member").firestore();
  await assertFails(updateDoc(doc(firestore, "users", "member"), { role: "admin" }));
});

test("users cannot edit another user's profile", async () => {
  const firestore = kiitContext("guest").firestore();
  await assertFails(
    updateDoc(doc(firestore, "users", "target"), {
      displayName: "Changed by another user",
      lastLoginAt: serverTimestamp(),
    }),
  );
});

test("a user can edit allowed profile fields without changing their role or identity", async () => {
  const firestore = kiitContext("guest").firestore();
  const profileRef = doc(firestore, "users", "guest");
  const updateBatch = writeBatch(firestore);
  const photoURL = "https://lh3.googleusercontent.com/a/student-photo";
  updateBatch.update(profileRef, {
    displayName: "Guest Student",
    photoURL,
    lastLoginAt: serverTimestamp(),
  });
  updateBatch.set(doc(firestore, "publicProfiles", "guest"), {
    uid: "guest",
    displayName: "Guest Student",
    photoURL,
    role: "guest",
    updatedAt: serverTimestamp(),
  });
  await assertSucceeds(updateBatch.commit());
  assert.equal((await getDoc(profileRef)).data()?.role, "guest");
  await assertFails(
    updateDoc(profileRef, { email: "new@kiit.ac.in", lastLoginAt: serverTimestamp() }),
  );
  const untrustedPhotoBatch = writeBatch(firestore);
  untrustedPhotoBatch.update(profileRef, {
    photoURL: "https://tracker.example/avatar.png",
    lastLoginAt: serverTimestamp(),
  });
  untrustedPhotoBatch.set(doc(firestore, "publicProfiles", "guest"), {
    uid: "guest",
    displayName: "Guest Student",
    photoURL: "https://tracker.example/avatar.png",
    role: "guest",
    updatedAt: serverTimestamp(),
  });
  await assertFails(untrustedPhotoBatch.commit());
  await assertFails(updateDoc(profileRef, { createdAt: serverTimestamp() }));
});

test("a user can normalize a legacy profile as a guest without choosing a role", async () => {
  const firestore = kiitContext("legacy").firestore();
  const profileRef = doc(firestore, "users", "legacy");
  const original = (await getDoc(profileRef)).data();
  const normalizeBatch = writeBatch(firestore);
  normalizeBatch.set(profileRef, {
    uid: "legacy",
    email: "legacy@kiit.ac.in",
    displayName: "Legacy Student",
    photoURL: null,
    role: "guest",
    createdAt: original.createdAt,
    lastLoginAt: serverTimestamp(),
  });
  normalizeBatch.set(doc(firestore, "publicProfiles", "legacy"), {
    uid: "legacy",
    displayName: "Legacy Student",
    photoURL: null,
    role: "guest",
    updatedAt: serverTimestamp(),
  });
  await assertSucceeds(normalizeBatch.commit());
  assert.equal((await getDoc(profileRef)).data()?.role, "guest");
});

test("a user can sign in when the removed role audit field is dropped", async () => {
  const firestore = kiitContext("legacy-audit").firestore();
  const profileRef = doc(firestore, "users", "legacy-audit");
  const original = (await getDoc(profileRef)).data();
  const normalizeBatch = writeBatch(firestore);
  normalizeBatch.set(profileRef, {
    uid: "legacy-audit",
    email: "legacy-audit@kiit.ac.in",
    displayName: "Legacy Audit Student",
    photoURL: null,
    role: "member",
    createdAt: original.createdAt,
    lastLoginAt: serverTimestamp(),
  });
  normalizeBatch.set(doc(firestore, "publicProfiles", "legacy-audit"), {
    uid: "legacy-audit",
    displayName: "Legacy Audit Student",
    photoURL: null,
    role: "member",
    updatedAt: serverTimestamp(),
  });
  await assertSucceeds(normalizeBatch.commit());
  const normalized = (await getDoc(profileRef)).data();
  assert.equal(normalized?.role, "member");
  assert.equal("roleChangeAuditId" in normalized, false);
});

test("legacy week, question, audit and system setting paths are closed to admins", async () => {
  const firestore = kiitContext("admin").firestore();
  await assertFails(setDoc(doc(firestore, "weeks", "legacy-sheet"), { title: "Legacy sheet" }));
  await assertFails(
    setDoc(doc(firestore, "weeks", "legacy-sheet", "questions", "legacy-question"), {
      title: "Legacy question",
    }),
  );
  await assertFails(
    setDoc(
      doc(
        firestore,
        "weeks",
        "legacy-sheet",
        "questions",
        "legacy-question",
        "judgeTests",
        "legacy-test",
      ),
      { input: "1", expectedOutput: "1" },
    ),
  );
  await assertFails(setDoc(doc(firestore, "auditLogs", "legacy-log"), { action: "legacy" }));
  await assertFails(setDoc(doc(firestore, "system", "settings"), { activeWeekId: null }));
  await assertFails(setDoc(doc(firestore, "system", "companyCatalog"), { initialized: true }));
});

test("the configured KIIT account atomically becomes the initial administrator", async () => {
  const firestore = kiitContext(initialAdminUid, initialAdminEmail).firestore();
  await assertSucceeds(bootstrapBatch(firestore).commit());

  const profile = await getDoc(doc(firestore, "users", initialAdminUid));
  const bootstrap = await getDoc(doc(firestore, "system", "bootstrap"));
  assert.equal(profile.data()?.role, "admin");
  assert.deepEqual(Object.keys(bootstrap.data() ?? {}).sort(), [
    "adminEmail",
    "adminUid",
    "initialized",
    "initializedAt",
  ]);
  assert.deepEqual(
    {
      initialized: bootstrap.data()?.initialized,
      adminUid: bootstrap.data()?.adminUid,
      adminEmail: bootstrap.data()?.adminEmail,
    },
    { initialized: true, adminUid: initialAdminUid, adminEmail: initialAdminEmail },
  );
});

test("a different verified KIIT email cannot initialize the administrator", async () => {
  const uid = "wrong-initial-admin";
  const email = "another.student@kiit.ac.in";
  const firestore = kiitContext(uid, email).firestore();
  await assertSucceeds(seedProfile(firestore, uid, "guest", email));
  await assertFails(bootstrapBatch(firestore, uid, initialAdminEmail).commit());
});

test("a Gmail account cannot initialize the administrator", async () => {
  const uid = "gmail-initial-admin";
  const firestore = testEnv
    .authenticatedContext(uid, { email: "student@gmail.com", email_verified: true })
    .firestore();
  await assertFails(bootstrapBatch(firestore, uid, initialAdminEmail).commit());
});

test("the bootstrap operation cannot run a second time", async () => {
  const firestore = kiitContext(initialAdminUid, initialAdminEmail).firestore();
  await assertSucceeds(bootstrapBatch(firestore).commit());
  await assertFails(bootstrapBatch(firestore).commit());
});

test("a guest cannot promote their role outside the bootstrap operation", async () => {
  const firestore = kiitContext(initialAdminUid, initialAdminEmail).firestore();
  await assertFails(updateDoc(doc(firestore, "users", initialAdminUid), { role: "admin" }));
});

test("the initialized bootstrap document cannot be overwritten", async () => {
  const firestore = kiitContext(initialAdminUid, initialAdminEmail).firestore();
  await assertSucceeds(bootstrapBatch(firestore).commit());
  const admin = kiitContext(initialAdminUid, initialAdminEmail).firestore();
  await assertFails(
    updateDoc(doc(admin, "system", "bootstrap"), { adminEmail: "other@kiit.ac.in" }),
  );
});

test("a normal user cannot delete the bootstrap document", async () => {
  const initialAdmin = kiitContext(initialAdminUid, initialAdminEmail).firestore();
  await assertSucceeds(bootstrapBatch(initialAdmin).commit());
  const guest = kiitContext("guest").firestore();
  await assertFails(doc(guest, "system", "bootstrap").delete());
});

test("the admin role, public profile and bootstrap lock must commit together", async () => {
  const firestore = kiitContext(initialAdminUid, initialAdminEmail).firestore();
  const profileRef = doc(firestore, "users", initialAdminUid);
  const bootstrapRef = doc(firestore, "system", "bootstrap");

  await assertFails(updateDoc(profileRef, { role: "admin" }));

  const partialBatch = writeBatch(firestore);
  partialBatch.update(profileRef, { role: "admin" });
  partialBatch.set(bootstrapRef, {
    initialized: true,
    adminUid: initialAdminUid,
    adminEmail: initialAdminEmail,
    initializedAt: serverTimestamp(),
  });
  await assertFails(partialBatch.commit());

  assert.equal((await getDoc(profileRef)).data()?.role, "guest");
  assert.equal((await getDoc(bootstrapRef)).exists, false);
});

test("an admin can assign a role with a plain role update and public profile update", async () => {
  const firestore = kiitContext("admin").firestore();
  const batch = writeBatch(firestore);
  batch.update(doc(firestore, "users", "target"), { role: "member" });
  batch.set(doc(firestore, "publicProfiles", "target"), {
    uid: "target",
    displayName: "target",
    photoURL: null,
    role: "member",
    updatedAt: serverTimestamp(),
  });
  await assertSucceeds(batch.commit());

  const updatedUser = (await getDoc(doc(firestore, "users", "target"))).data();
  assert.equal(updatedUser?.role, "member");
  assert.equal((await getDoc(doc(firestore, "publicProfiles", "target"))).data()?.role, "member");
});

test("guests and members cannot change roles", async () => {
  for (const actor of ["guest", "member"]) {
    const firestore = kiitContext(actor, actor).firestore();
    const batch = writeBatch(firestore);
    batch.update(doc(firestore, "users", "target"), { role: "admin" });
    batch.set(doc(firestore, "publicProfiles", "target"), {
      uid: "target",
      displayName: "target",
      photoURL: null,
      role: "admin",
      updatedAt: serverTimestamp(),
    });
    await assertFails(batch.commit());
  }
});

test("an admin role update cannot change another profile field in the same write", async () => {
  const firestore = kiitContext("admin").firestore();
  const batch = writeBatch(firestore);
  batch.update(doc(firestore, "users", "target"), {
    role: "member",
    displayName: "Changed by admin",
  });
  batch.set(doc(firestore, "publicProfiles", "target"), {
    uid: "target",
    displayName: "Changed by admin",
    photoURL: null,
    role: "member",
    updatedAt: serverTimestamp(),
  });
  await assertFails(batch.commit());
});

test("normal users cannot change role through their profile update", async () => {
  const firestore = kiitContext("guest", "guest").firestore();
  await assertFails(
    updateDoc(doc(firestore, "users", "guest"), {
      role: "admin",
      displayName: "Role change hidden among profile fields",
      lastLoginAt: serverTimestamp(),
    }),
  );
});

function deterministicAttemptId(uid, weekId, questionId) {
  return `${uid}~${weekId}~${questionId}`;
}

async function openAttempt(
  firestore,
  uid = "guest",
  weekId = catalogSheetId,
  questionId = catalogQuestionId,
) {
  const attemptId = deterministicAttemptId(uid, weekId, questionId);
  const attemptRef = doc(firestore, "attempts", attemptId);
  await firestore.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(attemptRef);
    if (!snapshot.exists) {
      transaction.set(attemptRef, {
        uid,
        weekId,
        questionId,
        startedAt: serverTimestamp(),
        solvedAt: null,
        failedSubmissions: 0,
        score: 0,
        scoreAt: null,
        status: "in_progress",
        language: "python",
        lastHeartbeatAt: serverTimestamp(),
        lastSubmissionId: null,
      });
    }
  });
  return attemptRef;
}

async function saveJudgedSubmission(firestore, attemptRef, status = "ACCEPTED") {
  const current = (await getDoc(attemptRef)).data();
  const submissionRef = doc(collection(firestore, "submissions"));
  const accepted = status === "ACCEPTED";
  const totalTests = 2;
  const passedTests = accepted ? totalTests : status === "WRONG_ANSWER" ? 1 : 0;
  const failedTests = status === "COMPILE_ERROR" ? 0 : totalTests - passedTests;
  const maxPoints = catalogQuestionPoints(current.weekId, current.questionId);
  const score = Math.floor((maxPoints * passedTests) / totalTests);
  const scoreAt =
    score > (current.score ?? 0) || (accepted && !current.scoreAt)
      ? serverTimestamp()
      : (current.scoreAt ?? null);
  const batch = writeBatch(firestore);
  batch.update(attemptRef, {
    status: accepted ? "solved" : current.status,
    solvedAt: accepted ? (current.solvedAt ?? serverTimestamp()) : current.solvedAt,
    failedSubmissions: current.failedSubmissions + (accepted ? 0 : 1),
    score: Math.max(current.score ?? 0, score),
    scoreAt,
    language: "python",
    lastSubmissionId: submissionRef.id,
  });
  batch.set(submissionRef, {
    attemptId: attemptRef.id,
    uid: current.uid,
    weekId: current.weekId,
    questionId: current.questionId,
    language: "python",
    status,
    runtimeMs: 15,
    failedTests,
    passedTests,
    totalTests,
    score,
    submittedAt: serverTimestamp(),
  });
  if (accepted) {
    batch.set(doc(firestore, "users", current.uid, "acceptedSolutions", submissionRef.id), {
      submissionId: submissionRef.id,
      attemptId: attemptRef.id,
      uid: current.uid,
      weekId: current.weekId,
      questionId: current.questionId,
      language: "python",
      status: "ACCEPTED",
      sourceCode: "def solution(): return 42",
      runtimeMs: 15,
      score,
      passedTests,
      totalTests,
      submittedAt: serverTimestamp(),
    });
  }
  await batch.commit();
  return submissionRef;
}

/**
 * Mirrors src/firebase/submissions.ts#recordLocalSubmission, including the
 * attempt transaction and elapsedMs. The client converters strip the model's
 * `id` field before writing, so the persisted documents never contain it.
 */
async function recordClientSubmission(firestore, input, { submissionId } = {}) {
  const attemptRef = doc(firestore, "attempts", input.attemptId);
  const submissionRef = doc(collection(firestore, "submissions"));
  await firestore.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(attemptRef);
    const attempt = snapshot.exists
      ? snapshot.data()
      : {
          uid: input.uid,
          weekId: input.weekId,
          questionId: input.questionId,
          elapsedMs: 0,
          solvedAt: null,
          failedSubmissions: 0,
          score: 0,
          scoreAt: null,
          status: "in_progress",
          language: input.language,
          lastSubmissionId: null,
        };
    assert.equal(attempt.uid, input.uid);
    assert.equal(attempt.weekId, input.weekId);
    assert.equal(attempt.questionId, input.questionId);

    const accepted = input.status === "ACCEPTED";
    const currentScore = attempt.score ?? 0;
    const scoreAt =
      input.score > currentScore || (accepted && !attempt.scoreAt)
        ? serverTimestamp()
        : (attempt.scoreAt ?? null);
    const solvedAt = accepted ? (attempt.solvedAt ?? serverTimestamp()) : attempt.solvedAt;
    const nextStatus = attempt.status === "solved" || accepted ? "solved" : "in_progress";
    const elapsedMs = Math.max(attempt.elapsedMs ?? 0, input.elapsedMs);

    transaction.set(submissionRef, {
      ...(submissionId ? { id: submissionId } : {}),
      attemptId: input.attemptId,
      uid: input.uid,
      weekId: input.weekId,
      questionId: input.questionId,
      language: input.language,
      status: input.status,
      runtimeMs: 15,
      elapsedMs,
      score: input.score,
      failedTests: input.totalTests - input.passedTests,
      passedTests: input.passedTests,
      totalTests: input.totalTests,
      submittedAt: serverTimestamp(),
    });
    if (accepted) {
      transaction.set(doc(firestore, "users", input.uid, "acceptedSolutions", submissionRef.id), {
        submissionId: submissionRef.id,
        attemptId: input.attemptId,
        uid: input.uid,
        weekId: input.weekId,
        questionId: input.questionId,
        language: input.language,
        status: "ACCEPTED",
        sourceCode: input.sourceCode,
        runtimeMs: 15,
        score: input.score,
        passedTests: input.passedTests,
        totalTests: input.totalTests,
        submittedAt: serverTimestamp(),
      });
    }
    const nextAttempt = {
      elapsedMs,
      updatedAt: serverTimestamp(),
      status: nextStatus,
      solvedAt,
      failedSubmissions: attempt.failedSubmissions + (accepted ? 0 : 1),
      score: Math.max(currentScore, input.score),
      scoreAt,
      language: input.language,
      lastSubmissionId: submissionRef.id,
    };
    if (snapshot.exists) transaction.update(attemptRef, nextAttempt);
    else transaction.set(attemptRef, { ...attempt, ...nextAttempt });
  });
  return { attemptRef, submissionRef };
}

function clientSubmissionInput(questionId, status, passedTests) {
  const totalTests = catalogQuestionTotalTests(catalogSheetId, questionId);
  return {
    uid: "guest",
    attemptId: deterministicAttemptId("guest", catalogSheetId, questionId),
    questionId,
    weekId: catalogSheetId,
    language: "python",
    sourceCode: "def solution(): return 42",
    status,
    elapsedMs: 60_000,
    passedTests,
    totalTests,
    score: Math.floor(
      (catalogQuestionPoints(catalogSheetId, questionId) * passedTests) / totalTests,
    ),
  };
}

async function seedLegacyAttempt(questionId, score, includeStoredId = false) {
  await testEnv.withSecurityRulesDisabled(async (context) => {
    const admin = context.firestore();
    await setDoc(
      doc(admin, "attempts", deterministicAttemptId("guest", catalogSheetId, questionId)),
      {
        ...(includeStoredId
          ? { id: deterministicAttemptId("guest", catalogSheetId, questionId) }
          : {}),
        uid: "guest",
        weekId: catalogSheetId,
        questionId,
        elapsedMs: 30_000,
        solvedAt: null,
        failedSubmissions: 0,
        score,
        scoreAt: score > 0 ? serverTimestamp() : null,
        status: "in_progress",
        language: "python",
        lastSubmissionId: null,
        updatedAt: serverTimestamp(),
      },
    );
  });
}

test("an attempt on a repository sheet and question is accepted", async () => {
  const firestore = kiitContext("guest").firestore();
  const attemptId = deterministicAttemptId("guest", catalogSheetId, catalogQuestionId);
  await assertSucceeds(
    setDoc(doc(firestore, "attempts", attemptId), {
      uid: "guest",
      weekId: catalogSheetId,
      questionId: catalogQuestionId,
      elapsedMs: 1000,
      solvedAt: null,
      failedSubmissions: 0,
      score: 0,
      scoreAt: null,
      status: "in_progress",
      language: "python",
      lastSubmissionId: null,
      updatedAt: serverTimestamp(),
    }),
  );
});

test("an attempt on a sheet outside the catalog is rejected", async () => {
  const firestore = kiitContext("guest").firestore();
  const attemptId = deterministicAttemptId("guest", "company-not-in-catalog", catalogQuestionId);
  await assertFails(
    setDoc(doc(firestore, "attempts", attemptId), {
      uid: "guest",
      weekId: "company-not-in-catalog",
      questionId: catalogQuestionId,
      elapsedMs: 1000,
      solvedAt: null,
      failedSubmissions: 0,
      score: 0,
      scoreAt: null,
      status: "in_progress",
      language: "python",
      lastSubmissionId: null,
      updatedAt: serverTimestamp(),
    }),
  );
});

test("a retired Activision 3Sum attempt cannot be recreated", async () => {
  const firestore = kiitContext("guest").firestore();
  await assertFails(openAttempt(firestore, "guest", "company-activision", "3sum"));
});

test("historical retired attempts stay readable but cannot be updated or deleted", async () => {
  const owner = kiitContext("guest").firestore();
  const attemptId = deterministicAttemptId("guest", "company-activision", "3sum");
  const attemptRef = doc(owner, "attempts", attemptId);
  await testEnv.withSecurityRulesDisabled(async (context) => {
    await setDoc(doc(context.firestore(), "attempts", attemptId), {
      id: attemptId,
      uid: "guest",
      weekId: "company-activision",
      questionId: "3sum",
      elapsedMs: 60_000,
      solvedAt: new Date("2025-01-01T00:00:00.000Z"),
      failedSubmissions: 0,
      score: 50,
      scoreAt: new Date("2025-01-01T00:00:00.000Z"),
      status: "solved",
      language: "python",
      updatedAt: new Date("2025-01-01T00:00:00.000Z"),
    });
  });

  await assertSucceeds(getDoc(attemptRef));
  await assertFails(updateDoc(attemptRef, { elapsedMs: 120_000, updatedAt: serverTimestamp() }));
  assert.equal((await getDoc(attemptRef)).data().score, 50);
});

test("KIIT guests and members have identical attempt access", async () => {
  for (const uid of ["guest", "member"]) {
    const firestore = kiitContext(uid).firestore();
    await openAttempt(firestore, uid);
    await assertSucceeds(
      firestore
        .collection("attempts")
        .where("uid", "==", uid)
        .where("weekId", "==", catalogSheetId)
        .orderBy("startedAt", "desc")
        .get(),
    );
  }
});

test("reopening a question reuses its deterministic attempt and original timer", async () => {
  const firestore = kiitContext("guest").firestore();
  const firstOpen = await openAttempt(firestore);
  const original = (await getDoc(firstOpen)).data().startedAt.toMillis();
  const secondOpen = await openAttempt(firestore);
  const reopened = (await getDoc(secondOpen)).data();
  assert.equal(firstOpen.id, secondOpen.id);
  assert.equal(reopened.startedAt.toMillis(), original);
  await assertFails(
    setDoc(firstOpen, {
      uid: "guest",
      weekId: catalogSheetId,
      questionId: catalogQuestionId,
      startedAt: serverTimestamp(),
      solvedAt: null,
      failedSubmissions: 0,
      score: 0,
      scoreAt: null,
      status: "in_progress",
      language: "python",
      lastHeartbeatAt: serverTimestamp(),
      lastSubmissionId: null,
    }),
  );
});

test("attempt identity and startedAt are immutable and heartbeat does not restart time", async () => {
  const owner = kiitContext("guest").firestore();
  const otherUser = kiitContext("member").firestore();
  const attemptRef = await openAttempt(owner);
  const original = (await getDoc(attemptRef)).data();
  await assertSucceeds(updateDoc(attemptRef, { lastHeartbeatAt: serverTimestamp() }));
  await assertFails(updateDoc(attemptRef, { startedAt: serverTimestamp() }));
  await assertFails(updateDoc(attemptRef, { uid: "member" }));
  await assertFails(updateDoc(attemptRef, { weekId: "company-amazon" }));
  await assertFails(updateDoc(attemptRef, { questionId: "palindrome-number" }));
  await assertFails(getDoc(doc(otherUser, "attempts", attemptRef.id)));
  await assertFails(updateDoc(doc(otherUser, "attempts", attemptRef.id), { status: "solved" }));
  assert.equal(
    (await getDoc(attemptRef)).data().startedAt.toMillis(),
    original.startedAt.toMillis(),
  );
});

test("KIIT users can derive standings from catalog attempts, not arbitrary listings", async () => {
  const owner = kiitContext("guest").firestore();
  const reader = kiitContext("member").firestore();
  const attemptRef = await openAttempt(owner);

  await assertFails(getDoc(doc(reader, "attempts", attemptRef.id)));
  await assertSucceeds(
    reader
      .collection("attempts")
      .where("weekId", "==", catalogSheetId)
      .orderBy(firebase.firestore.FieldPath.documentId())
      .limit(500)
      .get(),
  );
  // The unpublished leaderboard reads the whole catalog in `in` batches of 30 sheets.
  const sheetIds = catalog.map(({ id }) => id);
  for (let offset = 0; offset < sheetIds.length; offset += 30) {
    await assertSucceeds(
      reader
        .collection("attempts")
        .where("weekId", "in", sheetIds.slice(offset, offset + 30))
        .orderBy(firebase.firestore.FieldPath.documentId())
        .limit(500)
        .get(),
    );
  }
  // Marathon standings also read copies of a sheet's problems on other company sheets.
  await assertSucceeds(
    reader
      .collection("attempts")
      .where("weekId", "==", catalogSheetId)
      .where("questionId", "in", [catalogQuestionId])
      .orderBy(firebase.firestore.FieldPath.documentId())
      .limit(500)
      .get(),
  );
  await assertFails(reader.collection("attempts").get());
  await assertFails(reader.collection("attempts").limit(500).get());
});

test("a guest cannot create a second attempt under a non-deterministic ID", async () => {
  const firestore = kiitContext("guest").firestore();
  await assertFails(
    setDoc(doc(firestore, "attempts", "second-timer"), {
      uid: "guest",
      weekId: catalogSheetId,
      questionId: catalogQuestionId,
      startedAt: serverTimestamp(),
      solvedAt: null,
      failedSubmissions: 0,
      score: 0,
      scoreAt: null,
      status: "in_progress",
      language: "python",
      lastHeartbeatAt: serverTimestamp(),
      lastSubmissionId: null,
    }),
  );
});

test("a failed local judge submission is atomic and increments failedSubmissions", async () => {
  const firestore = kiitContext("guest").firestore();
  const attemptRef = await openAttempt(firestore);
  const submissionRef = await saveJudgedSubmission(firestore, attemptRef, "WRONG_ANSWER");
  assert.equal((await getDoc(attemptRef)).data().failedSubmissions, 1);
  assert.equal((await getDoc(attemptRef)).data().score, Math.floor(catalogQuestionPointsValue / 2));
  assert.equal((await getDoc(submissionRef)).data().status, "WRONG_ANSWER");
  assert.equal(
    (await getDoc(submissionRef)).data().score,
    Math.floor(catalogQuestionPointsValue / 2),
  );
});

test("compile failures and timeouts are recorded with their local judge statuses", async () => {
  const firestore = kiitContext("guest").firestore();
  const attemptRef = await openAttempt(firestore);
  const compileFailure = await saveJudgedSubmission(firestore, attemptRef, "COMPILE_ERROR");
  const timeout = await saveJudgedSubmission(firestore, attemptRef, "TIME_LIMIT_EXCEEDED");
  assert.equal((await getDoc(compileFailure)).data().failedTests, 0);
  assert.equal((await getDoc(timeout)).data().status, "TIME_LIMIT_EXCEEDED");
  assert.equal((await getDoc(attemptRef)).data().failedSubmissions, 2);
});

test("accepted submissions award the catalog points for each difficulty", async () => {
  const firestore = kiitContext("guest").firestore();
  for (const questionId of ["two-sum", "3sum", "trapping-rain-water"]) {
    const attemptRef = await openAttempt(firestore, "guest", catalogSheetId, questionId);
    await saveJudgedSubmission(firestore, attemptRef, "ACCEPTED");
    assert.equal(
      (await getDoc(attemptRef)).data().score,
      catalogQuestionPoints(catalogSheetId, questionId),
    );
  }
});

test("client-judged accepted submissions save for easy, medium and hard questions", async () => {
  const firestore = kiitContext("guest").firestore();
  for (const questionId of ["two-sum", "3sum", "trapping-rain-water"]) {
    const totalTests = catalogQuestionTotalTests(catalogSheetId, questionId);
    const points = catalogQuestionPoints(catalogSheetId, questionId);
    const { attemptRef, submissionRef } = await assertSucceeds(
      recordClientSubmission(firestore, clientSubmissionInput(questionId, "ACCEPTED", totalTests)),
    );
    const attempt = (await getDoc(attemptRef)).data();
    const submission = (await getDoc(submissionRef)).data();
    assert.equal(attempt.status, "solved");
    assert.equal(attempt.score, points);
    assert.equal(attempt.failedSubmissions, 0);
    assert.equal(attempt.elapsedMs, 60_000);
    assert.equal(attempt.lastSubmissionId, submissionRef.id);
    assert.ok(attempt.scoreAt);
    assert.ok(attempt.solvedAt);
    assert.equal(submission.status, "ACCEPTED");
    assert.equal(submission.score, points);
    assert.equal(submission.passedTests, totalTests);
    assert.equal(submission.failedTests, 0);
    assert.equal(submission.elapsedMs, 60_000);
    const accepted = await getDoc(
      doc(firestore, "users", "guest", "acceptedSolutions", submissionRef.id),
    );
    assert.equal(accepted.data().sourceCode, "def solution(): return 42");
    assert.equal(accepted.data().language, "python");
    assert.equal(accepted.data().submissionId, submissionRef.id);
  }
});

// The rules look a sheet up one by one, so the last sheets use the most of the evaluation budget.
test("every catalog sheet accepts a solved submission", async () => {
  const firestore = kiitContext("guest").firestore();
  for (const sheet of catalog) {
    const question =
      sheet.questions.findLast(({ difficulty }) => difficulty === "medium") ?? sheet.questions[0];
    const totalTests = question.examples.length + question.judgeTests.length;
    const { attemptRef } = await assertSucceeds(
      recordClientSubmission(firestore, {
        uid: "guest",
        attemptId: deterministicAttemptId("guest", sheet.id, question.id),
        questionId: question.id,
        weekId: sheet.id,
        language: "python",
        sourceCode: "def solution(): return 42",
        status: "ACCEPTED",
        elapsedMs: 60_000,
        passedTests: totalTests,
        totalTests,
        score: question.points,
      }),
    );
    assert.equal((await getDoc(attemptRef)).data().score, question.points, sheet.id);
  }
});

test("client-judged partial submissions save for easy, medium and hard questions", async () => {
  const firestore = kiitContext("guest").firestore();
  for (const questionId of ["two-sum", "3sum", "trapping-rain-water"]) {
    const totalTests = catalogQuestionTotalTests(catalogSheetId, questionId);
    const partialScore = Math.floor(catalogQuestionPoints(catalogSheetId, questionId) / totalTests);
    const { attemptRef, submissionRef } = await assertSucceeds(
      recordClientSubmission(firestore, clientSubmissionInput(questionId, "WRONG_ANSWER", 1)),
    );
    const attempt = (await getDoc(attemptRef)).data();
    const submission = (await getDoc(submissionRef)).data();
    assert.equal(attempt.status, "in_progress");
    assert.equal(attempt.score, partialScore);
    assert.equal(attempt.failedSubmissions, 1);
    assert.equal(attempt.solvedAt, null);
    assert.equal(submission.status, "WRONG_ANSWER");
    assert.equal(submission.score, partialScore);
    assert.equal(submission.passedTests, 1);
    assert.equal(submission.failedTests, totalTests - 1);
    assert.equal(submission.elapsedMs, 60_000);
  }
});

test("a legacy 100-point attempt accepts a new wrong answer", async () => {
  const firestore = kiitContext("guest").firestore();
  await seedLegacyAttempt("two-sum", 100);
  const totalTests = catalogQuestionTotalTests(catalogSheetId, "two-sum");
  const partialScore = Math.floor(catalogQuestionPoints(catalogSheetId, "two-sum") / totalTests);
  const { attemptRef, submissionRef } = await assertSucceeds(
    recordClientSubmission(firestore, clientSubmissionInput("two-sum", "WRONG_ANSWER", 1)),
  );
  const attempt = (await getDoc(attemptRef)).data();
  assert.equal(attempt.score, 100);
  assert.equal(attempt.failedSubmissions, 1);
  assert.equal(attempt.status, "in_progress");
  assert.equal((await getDoc(submissionRef)).data().score, partialScore);
});

test("a legacy attempt carrying a stored id accepts a new result", async () => {
  const firestore = kiitContext("guest").firestore();
  await seedLegacyAttempt("two-sum", 100, true);
  const { attemptRef } = await assertSucceeds(
    recordClientSubmission(firestore, clientSubmissionInput("two-sum", "WRONG_ANSWER", 1)),
  );
  const attempt = (await getDoc(attemptRef)).data();
  assert.equal(attempt.id, deterministicAttemptId("guest", catalogSheetId, "two-sum"));
  assert.equal(attempt.failedSubmissions, 1);
});

test("a persisted id field must match its document id", async () => {
  const firestore = kiitContext("guest").firestore();
  const totalTests = catalogQuestionTotalTests(catalogSheetId, "two-sum");
  await assertFails(
    recordClientSubmission(firestore, clientSubmissionInput("two-sum", "ACCEPTED", totalTests), {
      submissionId: "mismatched-submission-id",
    }),
  );
});

test("an attempt below the new maximum accepts an improved accepted result", async () => {
  const firestore = kiitContext("guest").firestore();
  await seedLegacyAttempt("3sum", 20);
  const totalTests = catalogQuestionTotalTests(catalogSheetId, "3sum");
  const points = catalogQuestionPoints(catalogSheetId, "3sum");
  const { attemptRef, submissionRef } = await assertSucceeds(
    recordClientSubmission(firestore, clientSubmissionInput("3sum", "ACCEPTED", totalTests)),
  );
  const attempt = (await getDoc(attemptRef)).data();
  assert.equal(attempt.score, points);
  assert.equal(attempt.status, "solved");
  assert.ok(attempt.solvedAt);
  assert.equal((await getDoc(submissionRef)).data().score, points);
});

test("accepted submissions can repeat without counting a solve twice", async () => {
  const firestore = kiitContext("guest").firestore();
  const attemptRef = await openAttempt(firestore);
  const first = await saveJudgedSubmission(firestore, attemptRef, "ACCEPTED");
  const solvedAt = (await getDoc(attemptRef)).data().solvedAt.toMillis();
  const second = await saveJudgedSubmission(firestore, attemptRef, "ACCEPTED");
  const attempt = (await getDoc(attemptRef)).data();
  assert.equal(attempt.status, "solved");
  assert.equal(attempt.score, catalogQuestionPointsValue);
  assert.equal(attempt.solvedAt.toMillis(), solvedAt);
  assert.equal(attempt.failedSubmissions, 0);
  assert.equal((await getDoc(first)).data().status, "ACCEPTED");
  assert.equal((await getDoc(second)).data().status, "ACCEPTED");
});

test("accepted source snapshots are private, atomic and immutable", async () => {
  const owner = kiitContext("guest").firestore();
  const attemptRef = await openAttempt(owner);
  const submissionRef = await saveJudgedSubmission(owner, attemptRef, "ACCEPTED");
  const acceptedRef = doc(owner, "users", "guest", "acceptedSolutions", submissionRef.id);
  const memberRef = doc(
    kiitContext("member").firestore(),
    "users",
    "guest",
    "acceptedSolutions",
    submissionRef.id,
  );
  const adminRef = doc(
    kiitContext("admin").firestore(),
    "users",
    "guest",
    "acceptedSolutions",
    submissionRef.id,
  );

  await assertSucceeds(getDoc(acceptedRef));
  await assertFails(getDoc(memberRef));
  await assertFails(getDoc(adminRef));
  await assertFails(updateDoc(acceptedRef, { sourceCode: "changed" }));
  await assertFails(acceptedRef.delete());
  await assertFails(
    setDoc(doc(owner, "users", "guest", "acceptedSolutions", "unlinked"), {
      submissionId: "unlinked",
      attemptId: attemptRef.id,
      uid: "guest",
      weekId: catalogSheetId,
      questionId: catalogQuestionId,
      language: "python",
      status: "ACCEPTED",
      sourceCode: "unlinked solution",
      runtimeMs: 15,
      score: catalogQuestionPointsValue,
      passedTests: 2,
      totalTests: 2,
      submittedAt: serverTimestamp(),
    }),
  );
});

test("a solved timestamp cannot be overwritten or accrue failed submissions", async () => {
  const firestore = kiitContext("guest").firestore();
  const attemptRef = await openAttempt(firestore);
  await saveJudgedSubmission(firestore, attemptRef, "ACCEPTED");
  const original = (await getDoc(attemptRef)).data();
  const forgedSubmission = doc(collection(firestore, "submissions"));
  const overwriteBatch = writeBatch(firestore);
  overwriteBatch.update(attemptRef, {
    status: "solved",
    solvedAt: new Date(original.solvedAt.toMillis() + 60_000),
    failedSubmissions: original.failedSubmissions,
    score: original.score,
    scoreAt: original.scoreAt,
    language: original.language,
    lastSubmissionId: forgedSubmission.id,
  });
  overwriteBatch.set(forgedSubmission, {
    attemptId: attemptRef.id,
    uid: original.uid,
    weekId: original.weekId,
    questionId: original.questionId,
    language: original.language,
    status: "ACCEPTED",
    runtimeMs: 15,
    failedTests: 0,
    passedTests: 2,
    totalTests: 2,
    score: catalogQuestionPointsValue,
    submittedAt: serverTimestamp(),
  });
  await assertFails(overwriteBatch.commit());
  await assertFails(saveJudgedSubmission(firestore, attemptRef, "WRONG_ANSWER"));

  const unchanged = (await getDoc(attemptRef)).data();
  assert.equal(unchanged.solvedAt.toMillis(), original.solvedAt.toMillis());
  assert.equal(unchanged.failedSubmissions, 0);
});

test("attempt updates without a matching submission are rejected", async () => {
  const firestore = kiitContext("guest").firestore();
  const attemptRef = await openAttempt(firestore);
  await assertFails(updateDoc(attemptRef, { failedSubmissions: 1 }));
  await assertFails(updateDoc(attemptRef, { status: "solved", solvedAt: serverTimestamp() }));
});

const draftAttemptId = deterministicAttemptId("guest", catalogSheetId, catalogQuestionId);

// Drafts live at users/{uid}/drafts/{attemptId}, so their rules never read an attempt document.
function draftDocumentRef(firestore, uid = "guest", attemptId = draftAttemptId) {
  return doc(firestore, "users", uid, "drafts", attemptId);
}

function draftFields(drafts, extra = {}) {
  return { drafts, updatedAt: serverTimestamp(), ...extra };
}

async function saveOwnerDraft(text = "private") {
  const ref = draftDocumentRef(kiitContext("guest").firestore());
  await assertSucceeds(setDoc(ref, draftFields({ python: text })));
  return ref;
}

function timedAttemptFields(elapsedMs) {
  return {
    uid: "guest",
    weekId: catalogSheetId,
    questionId: catalogQuestionId,
    elapsedMs,
    solvedAt: null,
    failedSubmissions: 0,
    score: 0,
    scoreAt: null,
    status: "in_progress",
    language: "python",
    lastSubmissionId: null,
    updatedAt: serverTimestamp(),
  };
}

test("an owner saves code drafts under their own user record and reads them back", async () => {
  const ref = draftDocumentRef(kiitContext("guest").firestore());
  await assertSucceeds(setDoc(ref, draftFields({ python: "print(1)" })));
  // The merge keeps the python text already saved, so a later save changes only its own language.
  await assertSucceeds(ref.set(draftFields({ rust: "fn main() {}" }), { merge: true }));
  const saved = (await getDoc(ref)).data();
  assert.equal(saved.drafts.python, "print(1)");
  assert.equal(saved.drafts.rust, "fn main() {}");
  assert.deepEqual(Object.keys(saved).sort(), ["drafts", "updatedAt"]);
});

test("another signed-in KIIT member cannot read or write an owner's code draft", async () => {
  const ownerRef = await saveOwnerDraft();
  const memberRef = draftDocumentRef(kiitContext("member").firestore());
  await assertFails(getDoc(memberRef));
  await assertFails(setDoc(memberRef, draftFields({ python: "overwritten" })));
  await assertFails(memberRef.set(draftFields({ python: "overwritten" }), { merge: true }));
  await assertFails(memberRef.delete());
  assert.equal((await getDoc(ownerRef)).data().drafts.python, "private");
});

test("a guest cannot read another user's code draft", async () => {
  await saveOwnerDraft();
  await assertFails(getDoc(draftDocumentRef(kiitContext("target").firestore())));
});

test("administrators cannot read a student's code draft", async () => {
  await saveOwnerDraft();
  await assertFails(getDoc(draftDocumentRef(kiitContext("admin").firestore())));
});

test("a draft is unavailable to an owner whose KIIT email is not verified", async () => {
  await saveOwnerDraft();
  const unverified = testEnv
    .authenticatedContext("guest", { email: "guest@kiit.ac.in", email_verified: false })
    .firestore();
  await assertFails(getDoc(draftDocumentRef(unverified)));
});

test("an oversize draft is refused, and exactly 60000 characters is accepted", async () => {
  const ref = draftDocumentRef(kiitContext("guest").firestore());
  const oversize = "a".repeat(60_001);
  await assertFails(setDoc(ref, draftFields({ python: oversize })));
  await assertFails(ref.set(draftFields({ rust: oversize }), { merge: true }));
  await assertSucceeds(setDoc(ref, draftFields({ python: "a".repeat(60_000) })));
  await assertFails(ref.set(draftFields({ python: oversize }), { merge: true }));
  assert.equal((await getDoc(ref)).data().drafts.python.length, 60_000);
});

test("accented characters count once each toward the 60000-character limit", async () => {
  const ref = draftDocumentRef(kiitContext("guest").firestore());
  await assertSucceeds(setDoc(ref, draftFields({ python: "é".repeat(60_000) })));
  assert.equal((await getDoc(ref)).data().drafts.python.length, 60_000);
});

test("draft languages are limited to the five supported languages", async () => {
  const ref = draftDocumentRef(kiitContext("guest").firestore());
  await assertFails(setDoc(ref, draftFields({ go: "package main" })));
  await assertFails(setDoc(ref, draftFields({ Python: "print(1)" })));
  await assertFails(setDoc(ref, draftFields({ python: "print(1)", go: "package main" })));
  await assertSucceeds(setDoc(ref, draftFields({ javascript: "console.log(1)" })));
  await assertFails(ref.set(draftFields({ typescript: "const a = 1;" }), { merge: true }));
  assert.deepEqual(Object.keys((await getDoc(ref)).data().drafts), ["javascript"]);
});

test("draft values must be text and drafts must be a map", async () => {
  const ref = draftDocumentRef(kiitContext("guest").firestore());
  await assertFails(setDoc(ref, draftFields({ python: 12 })));
  await assertFails(setDoc(ref, draftFields({ python: null })));
  await assertFails(setDoc(ref, draftFields({ python: ["print(1)"] })));
  await assertFails(setDoc(ref, { drafts: "print(1)", updatedAt: serverTimestamp() }));
});

test("draft documents hold only drafts and a server updatedAt", async () => {
  const ref = draftDocumentRef(kiitContext("guest").firestore());
  await assertFails(setDoc(ref, draftFields({ python: "print(1)" }, { uid: "guest" })));
  await assertFails(setDoc(ref, draftFields({ python: "print(1)" }, { elapsedMs: 0 })));
  await assertFails(setDoc(ref, { drafts: { python: "print(1)" } }));
  await assertFails(setDoc(ref, { updatedAt: serverTimestamp() }));
  await assertFails(setDoc(ref, draftFields({ python: "print(1)" }, { updatedAt: new Date() })));
  await assertSucceeds(setDoc(ref, draftFields({ python: "print(1)" })));
  await assertFails(ref.set({ uid: "guest" }, { merge: true }));
  assert.deepEqual(Object.keys((await getDoc(ref)).data()).sort(), ["drafts", "updatedAt"]);
});

test("draft documents cannot be deleted", async () => {
  const ref = await saveOwnerDraft("print(1)");
  await assertFails(ref.delete());
  assert.equal((await getDoc(ref)).data().drafts.python, "print(1)");
});

test("attempt documents no longer accept a drafts field", async () => {
  const firestore = kiitContext("guest").firestore();
  const attemptRef = doc(firestore, "attempts", draftAttemptId);
  await assertFails(setDoc(attemptRef, { ...timedAttemptFields(5_000), drafts: { python: "x" } }));
  await assertSucceeds(setDoc(attemptRef, timedAttemptFields(5_000)));
  await assertFails(
    updateDoc(attemptRef, { drafts: { python: "x" }, updatedAt: serverTimestamp() }),
  );
  assert.equal((await getDoc(attemptRef)).data().drafts, undefined);
});

test("accumulated elapsed time never decreases", async () => {
  const firestore = kiitContext("guest").firestore();
  const attemptRef = doc(firestore, "attempts", draftAttemptId);
  await assertSucceeds(setDoc(attemptRef, timedAttemptFields(5_000)));
  await assertFails(updateDoc(attemptRef, { elapsedMs: 4_000, updatedAt: serverTimestamp() }));
  await assertSucceeds(updateDoc(attemptRef, { elapsedMs: 6_000, updatedAt: serverTimestamp() }));
  assert.equal((await getDoc(attemptRef)).data().elapsedMs, 6_000);
});

test("a signed-in KIIT user can read the published release version", async () => {
  await seedReleaseDocument("0.2.0");
  const reference = doc(kiitContext("guest").firestore(), "system", "release");
  const snapshot = await assertSucceeds(getDoc(reference));
  assert.equal(snapshot.data()?.version, "0.2.0");
});

test("signed-out visitors cannot read the release version", async () => {
  await seedReleaseDocument();
  const reference = doc(testEnv.unauthenticatedContext().firestore(), "system", "release");
  await assertFails(getDoc(reference));
});

test("a signed-in account outside KIIT cannot read the release version", async () => {
  await seedReleaseDocument();
  const firestore = testEnv
    .authenticatedContext("gmail", { email: "student@gmail.com", email_verified: true })
    .firestore();
  await assertFails(getDoc(doc(firestore, "system", "release")));
});

test("no signed-in user can create, update or delete the release version", async () => {
  const guest = doc(kiitContext("guest").firestore(), "system", "release");
  const admin = doc(kiitContext("admin").firestore(), "system", "release");
  const forged = { version: "9.9.9", updatedAt: new Date("2026-11-01T00:00:00.000Z") };
  await assertFails(setDoc(guest, forged));
  await assertFails(setDoc(admin, forged));

  await seedReleaseDocument("0.2.0");
  await assertFails(updateDoc(guest, { version: "9.9.9" }));
  await assertFails(updateDoc(admin, { version: "9.9.9" }));
  await assertFails(guest.delete());
  await assertFails(admin.delete());
  assert.equal((await getDoc(guest)).data()?.version, "0.2.0");
});

test("signed-in users cannot list the system collection to find the release version", async () => {
  await seedReleaseDocument();
  await assertFails(kiitContext("guest").firestore().collection("system").get());
});
