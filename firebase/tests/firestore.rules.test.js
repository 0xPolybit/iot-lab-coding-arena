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
const publishedWeek = {
  number: 1,
  title: "Published week",
  company: "IoT Lab",
  companyLogoUrl: null,
  description: "Weekly challenge",
  startsAt: new Date("2026-01-01T00:00:00.000Z"),
  endsAt: new Date("2026-01-08T00:00:00.000Z"),
  status: "published",
  penaltyMinutes: 0,
  createdBy: "admin",
  createdAt: serverTimestamp(),
  updatedAt: serverTimestamp(),
};

let testEnv;

function kiitContext(uid) {
  return testEnv.authenticatedContext(uid, {
    email: `${uid}@kiit.ac.in`,
    email_verified: true,
  });
}

async function seedProfile(firestore, uid, role) {
  await setDoc(doc(firestore, "users", uid), {
    uid,
    email: `${uid}@kiit.ac.in`,
    displayName: uid,
    photoURL: null,
    role,
    createdAt: serverTimestamp(),
    lastLoginAt: serverTimestamp(),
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
      setDoc(doc(firestore, "users", "legacy"), {
        uid: "legacy",
        email: "legacy@kiit.ac.in",
        displayName: "Legacy Student",
        photoURL: null,
        createdAt: new Date("2025-01-01T00:00:00.000Z"),
        updatedAt: serverTimestamp(),
      }),
    ]);
    await setDoc(doc(firestore, "weeks", "published"), publishedWeek);
    await setDoc(doc(firestore, "weeks", "draft"), {
      ...publishedWeek,
      status: "draft",
    });
    await setDoc(doc(firestore, "weeks", "published", "questions", "sample"), {
      weekId: "published",
      title: "Sample problem",
      slug: "sample-problem",
      description: "Add two numbers.",
      inputFormat: "Two integers.",
      outputFormat: "Their sum.",
      difficulty: "easy",
      topics: ["arrays"],
      constraints: ["1 <= n <= 10"],
      examples: [{ input: "1 2", expectedOutput: "3" }],
      starterCode: {},
      allowedLanguages: ["rust", "cpp", "python"],
      order: 1,
      points: 100,
      timeLimitMs: 2000,
      outputLimitBytes: 65536,
      published: true,
      createdBy: "admin",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await setDoc(
      doc(firestore, "weeks", "published", "questions", "sample", "judgeTests", "hidden"),
      {
        input: "999 1",
        expectedOutput: "1000",
        isHidden: true,
        createdBy: "admin",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      },
    );
  });
});

after(async () => {
  await testEnv.cleanup();
});

test("unauthenticated users cannot read Firestore documents", async () => {
  const firestore = testEnv.unauthenticatedContext().firestore();
  await assertFails(getDoc(doc(firestore, "weeks", "published")));
});

test("gmail.com accounts are rejected", async () => {
  const firestore = testEnv
    .authenticatedContext("gmail", { email: "student@gmail.com", email_verified: true })
    .firestore();
  await assertFails(getDoc(doc(firestore, "weeks", "published")));
});

test("other university accounts are rejected", async () => {
  const firestore = testEnv
    .authenticatedContext("iit", { email: "student@iit.ac.in", email_verified: true })
    .firestore();
  await assertFails(getDoc(doc(firestore, "weeks", "published")));
});

test("unverified KIIT accounts are rejected", async () => {
  const firestore = testEnv
    .authenticatedContext("unverified", { email: "student@kiit.ac.in", email_verified: false })
    .firestore();
  await assertFails(getDoc(doc(firestore, "weeks", "published")));
});

test("KIIT guests can read published challenges and create only a guest profile", async () => {
  const firestore = kiitContext("new-guest").firestore();
  await assertSucceeds(getDoc(doc(firestore, "weeks", "published")));
  await assertFails(getDoc(doc(firestore, "weeks", "draft")));
  await assertSucceeds(
    setDoc(doc(firestore, "users", "new-guest"), {
      uid: "new-guest",
      email: "new-guest@kiit.ac.in",
      displayName: "New Guest",
      photoURL: null,
      role: "guest",
      createdAt: serverTimestamp(),
      lastLoginAt: serverTimestamp(),
    }),
  );
});

test("KIIT members are authorized from their Firestore profile role", async () => {
  const firestore = kiitContext("member").firestore();
  await assertSucceeds(getDoc(doc(firestore, "users", "member")));
  await assertSucceeds(getDoc(doc(firestore, "weeks", "published")));
  await assertFails(
    getDoc(doc(firestore, "weeks", "published", "questions", "sample", "judgeTests", "hidden")),
  );
});

test("KIIT admins can read user profiles and hidden judge tests", async () => {
  const firestore = kiitContext("admin").firestore();
  await assertSucceeds(getDoc(doc(firestore, "users", "target")));
  await assertSucceeds(
    getDoc(doc(firestore, "weeks", "published", "questions", "sample", "judgeTests", "hidden")),
  );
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
  await assertSucceeds(
    updateDoc(profileRef, {
      displayName: "Guest Student",
      photoURL: "https://example.com/avatar.png",
      lastLoginAt: serverTimestamp(),
    }),
  );
  assert.equal((await getDoc(profileRef)).data()?.role, "guest");
  await assertFails(
    updateDoc(profileRef, { email: "new@kiit.ac.in", lastLoginAt: serverTimestamp() }),
  );
  await assertFails(updateDoc(profileRef, { createdAt: serverTimestamp() }));
});

test("a user can normalize a legacy profile as a guest without choosing a role", async () => {
  const firestore = kiitContext("legacy").firestore();
  const profileRef = doc(firestore, "users", "legacy");
  const original = (await getDoc(profileRef)).data();
  await assertSucceeds(
    setDoc(profileRef, {
      uid: "legacy",
      email: "legacy@kiit.ac.in",
      displayName: "Legacy Student",
      photoURL: null,
      role: "guest",
      createdAt: original.createdAt,
      lastLoginAt: serverTimestamp(),
    }),
  );
  assert.equal((await getDoc(profileRef)).data()?.role, "guest");
});

test("a guest cannot create a week", async () => {
  const firestore = kiitContext("guest").firestore();
  await assertFails(
    setDoc(doc(firestore, "weeks", "guest-created"), {
      ...publishedWeek,
      createdBy: "guest",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }),
  );
});

test("an admin can create and edit a week", async () => {
  const firestore = kiitContext("admin").firestore();
  const weekRef = doc(firestore, "weeks", "admin-created");
  await assertSucceeds(
    setDoc(weekRef, {
      ...publishedWeek,
      createdBy: "admin",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }),
  );
  await assertSucceeds(
    updateDoc(weekRef, { title: "Edited by admin", updatedAt: serverTimestamp() }),
  );
  assert.equal((await getDoc(weekRef)).data()?.title, "Edited by admin");
});

test("an admin can manage questions and hidden judge tests", async () => {
  const firestore = kiitContext("admin").firestore();
  const questionRef = doc(firestore, "weeks", "published", "questions", "admin-question");
  await assertSucceeds(
    setDoc(questionRef, {
      weekId: "published",
      title: "Admin problem",
      slug: "admin-problem",
      description: "Solve this problem.",
      inputFormat: "One value.",
      outputFormat: "The value.",
      difficulty: "medium",
      topics: ["strings"],
      constraints: ["n <= 100"],
      examples: [{ input: "x", expectedOutput: "x" }],
      starterCode: { rust: "fn main() {}" },
      allowedLanguages: ["rust"],
      order: 2,
      points: 200,
      timeLimitMs: 1000,
      outputLimitBytes: 4096,
      published: false,
      createdBy: "admin",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }),
  );
  await assertSucceeds(updateDoc(questionRef, { published: true, updatedAt: serverTimestamp() }));

  const testRef = doc(
    firestore,
    "weeks",
    "published",
    "questions",
    "admin-question",
    "judgeTests",
    "hidden-test",
  );
  await assertSucceeds(
    setDoc(testRef, {
      input: "hidden input",
      expectedOutput: "hidden output",
      isHidden: true,
      createdBy: "admin",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }),
  );
  await assertSucceeds(
    updateDoc(testRef, { expectedOutput: "updated", updatedAt: serverTimestamp() }),
  );
  await assertSucceeds(testRef.delete());
});

test("an admin can assign a role and create its audit record atomically", async () => {
  const firestore = kiitContext("admin", "admin").firestore();
  const batch = writeBatch(firestore);
  batch.update(doc(firestore, "users", "target"), { role: "member" });
  const logRef = doc(collection(firestore, "auditLogs"));
  batch.set(logRef, {
    actorUid: "admin",
    action: "user.role_assigned",
    targetPath: "users/target",
    targetId: "target",
    metadata: { previousRole: "guest", role: "member" },
    createdAt: serverTimestamp(),
  });
  await assertSucceeds(batch.commit());
  assert.equal((await getDoc(doc(firestore, "users", "target"))).data()?.role, "member");
});

test("attempts can be created and updated only by their owner", async () => {
  const owner = kiitContext("guest").firestore();
  const otherUser = kiitContext("member").firestore();
  const attemptRef = doc(owner, "attempts", "guest-attempt");
  await assertSucceeds(
    setDoc(attemptRef, {
      uid: "guest",
      weekId: "published",
      questionId: "sample",
      startedAt: serverTimestamp(),
      solvedAt: null,
      failedSubmissions: 0,
      status: "in_progress",
      language: "rust",
    }),
  );
  await assertSucceeds(updateDoc(attemptRef, { failedSubmissions: 1 }));
  await assertFails(getDoc(doc(otherUser, "attempts", "guest-attempt")));
  await assertFails(updateDoc(doc(otherUser, "attempts", "guest-attempt"), { status: "solved" }));
});
