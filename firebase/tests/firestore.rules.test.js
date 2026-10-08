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

function kiitContext(uid, email = `${uid}@kiit.ac.in`) {
  const authenticatedEmail = email.includes("@") ? email : `${uid}@kiit.ac.in`;
  return testEnv.authenticatedContext(uid, {
    email: authenticatedEmail,
    email_verified: true,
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
  const auditRef = doc(collection(firestore, "auditLogs"));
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
    auditLogId: auditRef.id,
  });
  batch.set(auditRef, {
    actorUid: uid,
    action: "system.bootstrapped",
    targetPath: "system/bootstrap",
    targetId: "bootstrap",
    metadata: { adminEmail: email },
    createdAt: serverTimestamp(),
  });
  return batch;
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
    ]);
    await setDoc(doc(firestore, "weeks", "published"), publishedWeek);
    await setDoc(doc(firestore, "weeks", "draft"), {
      ...publishedWeek,
      status: "draft",
    });
    await setDoc(doc(firestore, "weeks", "archived"), {
      ...publishedWeek,
      status: "archived",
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
    await setDoc(doc(firestore, "weeks", "archived", "questions", "archive-sample"), {
      weekId: "archived",
      title: "Archived problem",
      slug: "archived-problem",
      description: "An old challenge.",
      inputFormat: "One integer.",
      outputFormat: "The integer.",
      difficulty: "easy",
      topics: ["basics"],
      constraints: ["1 <= n <= 10"],
      examples: [{ input: "1", expectedOutput: "1" }],
      starterCode: {},
      allowedLanguages: ["rust"],
      order: 1,
      points: 50,
      timeLimitMs: 1000,
      outputLimitBytes: 1024,
      published: true,
      createdBy: "admin",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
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
  await assertSucceeds(getDoc(doc(firestore, "weeks", "archived")));
  await assertSucceeds(getDoc(doc(firestore, "weeks", "archived", "questions", "archive-sample")));
  await assertFails(getDoc(doc(firestore, "weeks", "draft")));
  await assertSucceeds(
    collection(firestore, "weeks")
      .where("status", "in", ["published", "archived"])
      .orderBy("startsAt", "desc")
      .get(),
  );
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
  await assertSucceeds(getDoc(doc(firestore, "weeks", "published")));
  await assertSucceeds(getDoc(doc(firestore, "weeks", "archived")));
  await assertSucceeds(getDoc(doc(firestore, "weeks", "published", "questions", "sample")));
  await assertSucceeds(
    getDoc(doc(firestore, "weeks", "published", "questions", "sample", "judgeTests", "hidden")),
  );
  await assertFails(
    getDoc(doc(firestore, "weeks", "draft", "questions", "sample", "judgeTests", "hidden")),
  );
});

test("KIIT guests and members have identical challenge and attempt access", async () => {
  for (const uid of ["guest", "member"]) {
    const firestore = kiitContext(uid).firestore();
    await assertSucceeds(
      getDoc(doc(firestore, "weeks", "archived", "questions", "archive-sample")),
    );

    await assertSucceeds(
      setDoc(
        doc(firestore, "attempts", deterministicAttemptId(uid, "archived", "archive-sample")),
        {
          uid,
          weekId: "archived",
          questionId: "archive-sample",
          startedAt: serverTimestamp(),
          solvedAt: null,
          failedSubmissions: 0,
          score: 0,
          scoreAt: null,
          status: "in_progress",
          language: "rust",
          lastHeartbeatAt: serverTimestamp(),
          lastSubmissionId: null,
        },
      ),
    );
    await assertSucceeds(
      firestore
        .collection("attempts")
        .where("uid", "==", uid)
        .where("weekId", "==", "archived")
        .orderBy("startedAt", "desc")
        .get(),
    );
  }
});

test("KIIT admins can read user profiles and manage judge tests", async () => {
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

test("guests and members cannot manage weeks, questions, samples, or judge tests through the SDK", async () => {
  for (const role of ["guest", "member"]) {
    const firestore = kiitContext(role).firestore();
    await assertFails(
      updateDoc(doc(firestore, "weeks", "published"), {
        title: `Changed by ${role}`,
        updatedAt: serverTimestamp(),
      }),
    );
    await assertFails(
      updateDoc(doc(firestore, "weeks", "published", "questions", "sample"), {
        examples: [{ input: "1", expectedOutput: "admin only" }],
        updatedAt: serverTimestamp(),
      }),
    );
    await assertFails(
      setDoc(
        doc(firestore, "weeks", "published", "questions", "sample", "judgeTests", `${role}-test`),
        {
          input: "private input",
          expectedOutput: "private output",
          isHidden: true,
          order: 1,
          timeLimitMs: 500,
          createdBy: role,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        },
      ),
    );
    await assertFails(
      setDoc(doc(firestore, "weeks", "member-created-week"), {
        ...publishedWeek,
        createdBy: role,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }),
    );
  }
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

test("an admin can create a scheduled week", async () => {
  const firestore = kiitContext("admin").firestore();
  await assertSucceeds(
    setDoc(doc(firestore, "weeks", "scheduled-week"), {
      ...publishedWeek,
      status: "scheduled",
      createdBy: "admin",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }),
  );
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
      archived: false,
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
      order: 0,
      timeLimitMs: 750,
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

test("the configured KIIT account atomically becomes the initial administrator", async () => {
  const firestore = kiitContext(initialAdminUid, initialAdminEmail).firestore();
  await assertSucceeds(bootstrapBatch(firestore).commit());

  const profile = await getDoc(doc(firestore, "users", initialAdminUid));
  const bootstrap = await getDoc(doc(firestore, "system", "bootstrap"));
  assert.equal(profile.data()?.role, "admin");
  assert.deepEqual(
    {
      initialized: bootstrap.data()?.initialized,
      adminUid: bootstrap.data()?.adminUid,
      adminEmail: bootstrap.data()?.adminEmail,
    },
    { initialized: true, adminUid: initialAdminUid, adminEmail: initialAdminEmail },
  );
  const audit = await getDoc(doc(firestore, "auditLogs", bootstrap.data().auditLogId));
  assert.equal(audit.data()?.action, "system.bootstrapped");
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

test("the admin role, bootstrap lock, and audit record must commit together", async () => {
  const firestore = kiitContext(initialAdminUid, initialAdminEmail).firestore();
  const profileRef = doc(firestore, "users", initialAdminUid);
  const bootstrapRef = doc(firestore, "system", "bootstrap");
  await assertFails(updateDoc(profileRef, { role: "admin" }));

  const auditId = doc(collection(firestore, "auditLogs")).id;
  const partialBatch = writeBatch(firestore);
  partialBatch.update(profileRef, { role: "admin" });
  partialBatch.set(bootstrapRef, {
    initialized: true,
    adminUid: initialAdminUid,
    adminEmail: initialAdminEmail,
    initializedAt: serverTimestamp(),
    auditLogId: auditId,
  });
  await assertFails(partialBatch.commit());

  assert.equal((await getDoc(profileRef)).data()?.role, "guest");
  assert.equal((await getDoc(bootstrapRef)).exists, false);
});

test("an admin can assign a role and create its audit record atomically", async () => {
  const firestore = kiitContext("admin", "admin").firestore();
  const auditId = doc(collection(firestore, "auditLogs")).id;
  const batch = writeBatch(firestore);
  batch.update(doc(firestore, "users", "target"), {
    role: "member",
    roleChangeAuditId: auditId,
  });
  batch.set(doc(firestore, "publicProfiles", "target"), {
    uid: "target",
    displayName: "target",
    photoURL: null,
    role: "member",
    updatedAt: serverTimestamp(),
  });
  batch.set(doc(firestore, "auditLogs", auditId), {
    actorUid: "admin",
    action: "user.role_assigned",
    targetPath: "users/target",
    targetId: "target",
    metadata: { previousRole: "guest", role: "member" },
    targetUid: "target",
    targetEmail: "target@kiit.ac.in",
    oldRole: "guest",
    newRole: "member",
    performedBy: "admin",
    performedAt: serverTimestamp(),
    createdAt: serverTimestamp(),
  });
  await assertSucceeds(batch.commit());
  const updatedUser = (await getDoc(doc(firestore, "users", "target"))).data();
  assert.equal(updatedUser?.role, "member");
  assert.equal(updatedUser?.roleChangeAuditId, auditId);
  assert.equal((await getDoc(doc(firestore, "publicProfiles", "target"))).data()?.role, "member");
  const audit = (await getDoc(doc(firestore, "auditLogs", auditId))).data();
  assert.equal(audit?.targetUid, "target");
  assert.equal(audit?.targetEmail, "target@kiit.ac.in");
  assert.equal(audit?.oldRole, "guest");
  assert.equal(audit?.newRole, "member");
  assert.equal(audit?.performedBy, "admin");
  assert.ok(audit?.performedAt);
});

test("guests and members cannot change roles", async () => {
  for (const actor of ["guest", "member"]) {
    const firestore = kiitContext(actor, actor).firestore();
    await assertFails(
      updateDoc(doc(firestore, "users", "target"), {
        role: "admin",
        roleChangeAuditId: "Abcdefghijklmnopqrst",
      }),
    );
  }
});

test("an admin role update without its linked audit record fails", async () => {
  const firestore = kiitContext("admin", "admin").firestore();
  await assertFails(
    updateDoc(doc(firestore, "users", "target"), {
      role: "member",
      roleChangeAuditId: "Abcdefghijklmnopqrst",
    }),
  );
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

async function openAttempt(firestore, uid = "guest", weekId = "published", questionId = "sample") {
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
  const score = Math.floor((100 * passedTests) / totalTests);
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
  await batch.commit();
  return submissionRef;
}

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
      weekId: "published",
      questionId: "sample",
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
  await assertFails(updateDoc(attemptRef, { weekId: "archived" }));
  await assertFails(updateDoc(attemptRef, { questionId: "archive-sample" }));
  await assertFails(getDoc(doc(otherUser, "attempts", attemptRef.id)));
  await assertFails(updateDoc(doc(otherUser, "attempts", attemptRef.id), { status: "solved" }));
  assert.equal(
    (await getDoc(attemptRef)).data().startedAt.toMillis(),
    original.startedAt.toMillis(),
  );
});

test("KIIT users can derive standings from visible-week attempts, not private draft attempts", async () => {
  const owner = kiitContext("guest").firestore();
  const reader = kiitContext("member").firestore();
  const attemptRef = await openAttempt(owner);

  await assertFails(getDoc(doc(reader, "attempts", attemptRef.id)));
  await assertSucceeds(
    reader
      .collection("attempts")
      .where("weekId", "==", "published")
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
      weekId: "published",
      questionId: "sample",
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
  assert.equal((await getDoc(attemptRef)).data().score, 50);
  assert.equal((await getDoc(submissionRef)).data().status, "WRONG_ANSWER");
  assert.equal((await getDoc(submissionRef)).data().score, 50);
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

test("accepted submissions can repeat without counting a solve twice", async () => {
  const firestore = kiitContext("guest").firestore();
  const attemptRef = await openAttempt(firestore);
  const first = await saveJudgedSubmission(firestore, attemptRef, "ACCEPTED");
  const solvedAt = (await getDoc(attemptRef)).data().solvedAt.toMillis();
  const second = await saveJudgedSubmission(firestore, attemptRef, "ACCEPTED");
  const attempt = (await getDoc(attemptRef)).data();
  assert.equal(attempt.status, "solved");
  assert.equal(attempt.score, 100);
  assert.equal(attempt.solvedAt.toMillis(), solvedAt);
  assert.equal(attempt.failedSubmissions, 0);
  assert.equal((await getDoc(first)).data().status, "ACCEPTED");
  assert.equal((await getDoc(second)).data().status, "ACCEPTED");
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
    score: 100,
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
