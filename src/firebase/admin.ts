import {
  doc,
  getDoc,
  getDocs,
  type DocumentReference,
  limit,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  where,
  writeBatch,
} from "firebase/firestore";
import { auth, db } from "./client";
import { companyQuestionPacks } from "../data/companyQuestionPacks";
import {
  auditLogsCollection,
  attemptsCollection,
  companySheetDocument,
  companySheetsCollection,
  judgeTestsCollection,
  leaderboardEntryDocument,
  publicProfileDocument,
  questionDocument,
  questionsCollection,
  userDocument,
  usersCollection,
} from "./collections";
import type {
  CompanySheet,
  CompanySheetStatus,
  Difficulty,
  LeaderboardEntry,
  ProgrammingLanguage,
  Question,
  QuestionExample,
  TestCase,
  User,
  UserRole,
} from "../types/models";

export interface NewCompanySheetInput {
  title: string;
  company: string;
  companyLogoUrl: string | null;
  description: string;
  status: CompanySheetStatus;
}

/** Backward-compatible type name for existing Admin UI imports. */
export type NewWeekInput = NewCompanySheetInput;
export type UpdateCompanySheetInput = Partial<NewCompanySheetInput>;
export type UpdateWeekInput = UpdateCompanySheetInput;

export interface NewQuestionInput {
  weekId: string;
  title: string;
  slug?: string;
  difficulty: Difficulty;
  topics: string[];
  description: string;
  inputFormat: string;
  outputFormat: string;
  constraints: string[];
  examples: QuestionExample[];
  starterCode: Partial<Record<ProgrammingLanguage, string>>;
  allowedLanguages: ProgrammingLanguage[];
  timeLimitMs: number;
  outputLimitBytes: number;
  points: number;
  order: number;
  published: boolean;
  archived?: boolean;
}

export interface AdminTestInput {
  input: string;
  expectedOutput: string;
  order: number;
  timeLimitMs: number | null;
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function writeAudit(
  batch: ReturnType<typeof writeBatch>,
  actorUid: string,
  action: string,
  targetPath: string,
  targetId: string,
  metadata: Record<string, string | number | boolean | null>,
): void {
  const logRef = doc(auditLogsCollection());
  batch.set(logRef, {
    id: logRef.id,
    actorUid,
    action,
    targetPath,
    targetId,
    metadata,
    createdAt: serverTimestamp(),
  });
}

function requireCurrentUser(): string {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error("Sign in before making an administrative change.");
  return uid;
}

export async function createCompanySheet(
  input: NewCompanySheetInput,
  createdBy: string,
): Promise<string> {
  const sheetRef = doc(companySheetsCollection());
  const batch = writeBatch(sheetRef.firestore);
  batch.set(sheetRef, {
    id: sheetRef.id,
    ...input,
    createdBy,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  writeAudit(batch, createdBy, "week.created", `weeks/${sheetRef.id}`, sheetRef.id, {
    title: input.title,
    status: input.status,
  });
  await batch.commit();
  return sheetRef.id;
}

export async function updateCompanySheet(
  sheetId: string,
  changes: UpdateCompanySheetInput,
  updatedBy = requireCurrentUser(),
): Promise<void> {
  const batch = writeBatch(companySheetDocument(sheetId).firestore);
  batch.update(companySheetDocument(sheetId), { ...changes, updatedAt: serverTimestamp() });
  writeAudit(batch, updatedBy, "week.updated", `weeks/${sheetId}`, sheetId, {
    changedFields: Object.keys(changes).join(","),
  });
  await batch.commit();
}

export async function duplicateCompanySheet(
  sheetId: string,
  createdBy = requireCurrentUser(),
): Promise<string> {
  const source = await getDoc(companySheetDocument(sheetId));
  if (!source.exists()) throw new Error("This company sheet no longer exists.");
  const sheet = source.data();
  return createCompanySheet(
    {
      title: `Copy of ${sheet.title}`.slice(0, 120),
      company: sheet.company,
      companyLogoUrl: sheet.companyLogoUrl,
      description: sheet.description,
      status: "draft",
    },
    createdBy,
  );
}

export async function deleteDraftCompanySheetSafely(
  sheetId: string,
  deletedBy = requireCurrentUser(),
) {
  const sheetRef = companySheetDocument(sheetId);
  const [weekSnapshot, questionSnapshot, attemptSnapshot] = await Promise.all([
    getDoc(sheetRef),
    getDocs(query(questionsCollection(sheetId), limit(1))),
    getDocs(query(attemptsCollection(), where("weekId", "==", sheetId), limit(1))),
  ]);
  if (!weekSnapshot.exists()) throw new Error("This company sheet no longer exists.");
  if (weekSnapshot.data().status !== "draft") throw new Error("Only draft weeks can be deleted.");
  if (!questionSnapshot.empty || !attemptSnapshot.empty) {
    throw new Error("This sheet has questions or attempts. Archive it instead of deleting it.");
  }

  const batch = writeBatch(sheetRef.firestore);
  batch.delete(sheetRef);
  writeAudit(batch, deletedBy, "week.deleted", sheetRef.path, sheetId, {
    title: weekSnapshot.data().title,
  });
  await batch.commit();
}

export async function createQuestion(input: NewQuestionInput, createdBy: string): Promise<string> {
  const questionRef = doc(questionsCollection(input.weekId));
  const slug = slugify(input.slug || input.title);
  const batch = writeBatch(questionRef.firestore);
  batch.set(questionRef, {
    id: questionRef.id,
    ...input,
    slug,
    archived: false,
    createdBy,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  writeAudit(
    batch,
    createdBy,
    "question.created",
    `weeks/${input.weekId}/questions/${questionRef.id}`,
    questionRef.id,
    { title: input.title, weekId: input.weekId },
  );
  await batch.commit();
  return questionRef.id;
}

export async function updateQuestion(
  weekId: string,
  questionId: string,
  changes: Partial<Omit<NewQuestionInput, "weekId">>,
  updatedBy = requireCurrentUser(),
): Promise<void> {
  const questionRef = questionDocument(weekId, questionId);
  const batch = writeBatch(questionRef.firestore);
  const update = { ...changes, updatedAt: serverTimestamp() };
  const slug =
    changes.slug?.trim() || (changes.title === undefined ? undefined : slugify(changes.title));
  batch.update(questionRef, { ...update, ...(slug === undefined ? {} : { slug }) });
  writeAudit(
    batch,
    updatedBy,
    "question.updated",
    `weeks/${weekId}/questions/${questionId}`,
    questionId,
    { changedFields: Object.keys(changes).join(",") },
  );
  await batch.commit();
}

export async function duplicateQuestion(
  weekId: string,
  questionId: string,
  createdBy = requireCurrentUser(),
): Promise<string> {
  const sourceRef = questionDocument(weekId, questionId);
  const [sourceSnapshot, testSnapshot] = await Promise.all([
    getDoc(sourceRef),
    getDocs(judgeTestsCollection(weekId, questionId)),
  ]);
  if (!sourceSnapshot.exists()) throw new Error("This question no longer exists.");

  const source = sourceSnapshot.data();
  const questionRef = doc(questionsCollection(weekId));
  const batch = writeBatch(questionRef.firestore);
  const title = `Copy of ${source.title}`.slice(0, 160);
  batch.set(questionRef, {
    ...source,
    id: questionRef.id,
    title,
    slug: slugify(title),
    published: false,
    archived: false,
    createdBy,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  writeAudit(batch, createdBy, "question.created", questionRef.path, questionRef.id, {
    title,
    weekId,
  });

  if (testSnapshot.size > 200)
    throw new Error("This question has too many judge tests to duplicate safely.");
  testSnapshot.docs.forEach((snapshot, index) => {
    const testRef = doc(judgeTestsCollection(weekId, questionRef.id));
    const test = snapshot.data();
    batch.set(testRef, {
      id: testRef.id,
      input: test.input,
      expectedOutput: test.expectedOutput,
      timeLimitMs: test.timeLimitMs ?? null,
      order: test.order ?? index,
      isHidden: true,
      createdBy,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    writeAudit(batch, createdBy, "judge_test.created", testRef.path, testRef.id, {
      questionId: questionRef.id,
      weekId,
    });
  });
  await batch.commit();
  return questionRef.id;
}

export async function deleteQuestionSafely(
  weekId: string,
  questionId: string,
  deletedBy = requireCurrentUser(),
): Promise<void> {
  const questionRef = questionDocument(weekId, questionId);
  const [questionSnapshot, testSnapshot, attemptSnapshot] = await Promise.all([
    getDoc(questionRef),
    getDocs(judgeTestsCollection(weekId, questionId)),
    getDocs(
      query(
        attemptsCollection(),
        where("weekId", "==", weekId),
        where("questionId", "==", questionId),
        limit(1),
      ),
    ),
  ]);
  if (!questionSnapshot.exists()) throw new Error("This question no longer exists.");
  if (!attemptSnapshot.empty)
    throw new Error("Students have attempts for this question. Archive it instead.");
  if (testSnapshot.size > 400)
    throw new Error("This question has too many judge tests to delete in one safe operation.");

  const batch = writeBatch(questionRef.firestore);
  testSnapshot.docs.forEach((snapshot) => batch.delete(snapshot.ref));
  batch.delete(questionRef);
  writeAudit(batch, deletedBy, "question.deleted", questionRef.path, questionId, {
    title: questionSnapshot.data().title,
    weekId,
  });
  await batch.commit();
}

export async function reorderQuestions(
  weekId: string,
  first: Question,
  second: Question,
  updatedBy = requireCurrentUser(),
): Promise<void> {
  const batch = writeBatch(questionDocument(weekId, first.id).firestore);
  batch.update(questionDocument(weekId, first.id), {
    order: second.order,
    updatedAt: serverTimestamp(),
  });
  batch.update(questionDocument(weekId, second.id), {
    order: first.order,
    updatedAt: serverTimestamp(),
  });
  for (const question of [first, second]) {
    writeAudit(
      batch,
      updatedBy,
      "question.updated",
      `weeks/${weekId}/questions/${question.id}`,
      question.id,
      {
        changedFields: "order",
      },
    );
  }
  await batch.commit();
}

export async function createJudgeTest(
  weekId: string,
  questionId: string,
  input: AdminTestInput,
  createdBy = requireCurrentUser(),
): Promise<string> {
  const testRef = doc(judgeTestsCollection(weekId, questionId));
  const batch = writeBatch(testRef.firestore);
  batch.set(testRef, {
    id: testRef.id,
    ...input,
    isHidden: true,
    createdBy,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  writeAudit(
    batch,
    createdBy,
    "judge_test.created",
    `weeks/${weekId}/questions/${questionId}/judgeTests/${testRef.id}`,
    testRef.id,
    { questionId, weekId },
  );
  await batch.commit();
  return testRef.id;
}

export async function updateJudgeTest(
  weekId: string,
  questionId: string,
  testId: string,
  input: AdminTestInput,
  updatedBy = requireCurrentUser(),
): Promise<void> {
  const testRef = doc(judgeTestsCollection(weekId, questionId), testId);
  const batch = writeBatch(testRef.firestore);
  batch.update(testRef, { ...input, updatedAt: serverTimestamp() });
  writeAudit(
    batch,
    updatedBy,
    "judge_test.updated",
    `weeks/${weekId}/questions/${questionId}/judgeTests/${testId}`,
    testId,
    { questionId, weekId },
  );
  await batch.commit();
}

export async function reorderJudgeTests(
  weekId: string,
  questionId: string,
  tests: TestCase[],
  updatedBy = requireCurrentUser(),
): Promise<void> {
  if (tests.length > 200)
    throw new Error("This question has too many judge tests to reorder safely.");
  const batch = writeBatch(questionDocument(weekId, questionId).firestore);
  tests.forEach((test, index) => {
    batch.update(doc(judgeTestsCollection(weekId, questionId), test.id), {
      order: index,
      updatedAt: serverTimestamp(),
    });
    writeAudit(
      batch,
      updatedBy,
      "judge_test.updated",
      `weeks/${weekId}/questions/${questionId}/judgeTests/${test.id}`,
      test.id,
      { questionId, weekId, changedFields: "order" },
    );
  });
  await batch.commit();
}

export async function deleteJudgeTest(
  weekId: string,
  questionId: string,
  testId: string,
  deletedBy = requireCurrentUser(),
): Promise<void> {
  const testRef = doc(judgeTestsCollection(weekId, questionId), testId);
  const batch = writeBatch(testRef.firestore);
  batch.delete(testRef);
  writeAudit(
    batch,
    deletedBy,
    "judge_test.deleted",
    `weeks/${weekId}/questions/${questionId}/judgeTests/${testId}`,
    testId,
    { questionId, weekId },
  );
  await batch.commit();
}

export async function listJudgeTests(weekId: string, questionId: string): Promise<TestCase[]> {
  const results = await getDocs(judgeTestsCollection(weekId, questionId));
  return results.docs
    .map((snapshot) => snapshot.data())
    .sort(
      (left, right) => (left.order ?? 0) - (right.order ?? 0) || left.id.localeCompare(right.id),
    );
}

export async function listAdminCompanySheets(): Promise<CompanySheet[]> {
  const results = await getDocs(companySheetsCollection());
  return results.docs
    .map((snapshot) => snapshot.data())
    .sort(
      (left, right) =>
        left.company.localeCompare(right.company, "en", { sensitivity: "base" }) ||
        left.title.localeCompare(right.title, "en", { sensitivity: "base" }),
    );
}

/** Removes question content copied by the previous auto-import while retaining all user progress. */
export async function removeLegacyCompanyQuestionData(): Promise<number> {
  const actorUid = requireCurrentUser();
  await ensureCompanyCatalogRulesReady(actorUid);
  const firestore = companySheetsCollection().firestore;
  let deletedCount = 0;

  for (const pack of companyQuestionPacks) {
    const sheetRef = companySheetDocument(pack.id);
    const sheetSnapshot = await getDoc(sheetRef);
    if (sheetSnapshot.exists() && sheetSnapshot.data().company !== pack.company) continue;

    const questionSnapshots = await getDocs(questionsCollection(pack.id));
    const referencesToDelete: DocumentReference[] = [];
    for (const questionSnapshot of questionSnapshots.docs) {
      const judgeTests = await getDocs(judgeTestsCollection(pack.id, questionSnapshot.id));
      referencesToDelete.push(
        ...judgeTests.docs.map((testSnapshot) => doc(firestore, testSnapshot.ref.path)),
      );
      referencesToDelete.push(doc(firestore, questionSnapshot.ref.path));
    }
    if (sheetSnapshot.exists()) referencesToDelete.push(doc(firestore, sheetRef.path));

    for (let offset = 0; offset < referencesToDelete.length; offset += 450) {
      const batch = writeBatch(firestore);
      for (const reference of referencesToDelete.slice(offset, offset + 450)) {
        batch.delete(reference);
      }
      await batch.commit();
      deletedCount += Math.min(450, referencesToDelete.length - offset);
    }
  }

  return deletedCount;
}

async function ensureCompanyCatalogRulesReady(actorUid: string): Promise<void> {
  const marker = doc(db, "system", "companyCatalog");
  try {
    await runTransaction(db, async (transaction) => {
      const snapshot = await transaction.get(marker);
      if (snapshot.exists()) {
        if (snapshot.data().schemaVersion !== 1) {
          throw new Error("The Firestore company catalog migration version is not supported.");
        }
        return;
      }

      transaction.set(marker, {
        schemaVersion: 1,
        createdBy: actorUid,
        createdAt: serverTimestamp(),
      });
    });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "permission-denied"
    ) {
      throw new Error(
        "Deploy the updated firestore.rules before removing the old company question copies. No Firestore data was removed.",
      );
    }
    throw error;
  }
}

/** Compatibility exports for releases that called these documents weeks. */
export const createWeek = createCompanySheet;
export const updateWeek = updateCompanySheet;
export const duplicateWeek = duplicateCompanySheet;
export const deleteDraftWeekSafely = deleteDraftCompanySheetSafely;
export const listAdminWeeks = listAdminCompanySheets;

export async function listAdminQuestions(weekId: string): Promise<Question[]> {
  const results = await getDocs(query(questionsCollection(weekId), orderBy("order", "asc")));
  return results.docs.map((snapshot) => snapshot.data());
}

export async function listAdminUsers(): Promise<User[]> {
  const results = await getDocs(usersCollection());
  return results.docs.map((snapshot) => snapshot.data());
}

export async function assignUserRole(uid: string, role: UserRole): Promise<void> {
  const actorUid = requireCurrentUser();
  if (uid === actorUid && role !== "admin") {
    throw new Error("You cannot change your own administrator role here.");
  }
  const profileRef = userDocument(uid);
  const auditRef = doc(auditLogsCollection());

  await runTransaction(profileRef.firestore, async (transaction) => {
    const profile = await transaction.get(profileRef);
    if (!profile.exists()) throw new Error("Create the student's profile before assigning a role.");

    const current = profile.data();
    const previousRole = current.role;
    if (previousRole === role) return;

    transaction.update(profileRef, { role, roleChangeAuditId: auditRef.id });
    transaction.set(publicProfileDocument(uid), {
      uid,
      displayName: current.displayName,
      photoURL: current.photoURL ?? null,
      role,
      updatedAt: serverTimestamp(),
    });
    transaction.set(auditRef, {
      id: auditRef.id,
      actorUid,
      action: "user.role_assigned",
      targetPath: `users/${uid}`,
      targetId: uid,
      metadata: { previousRole, role },
      targetUid: uid,
      targetEmail: current.email,
      oldRole: previousRole,
      newRole: role,
      performedBy: actorUid,
      performedAt: serverTimestamp(),
      createdAt: serverTimestamp(),
    });
  });
}

export async function setLeaderboardEntry(
  weekId: string,
  entry: Omit<LeaderboardEntry, "weekId" | "updatedAt">,
  updatedBy = requireCurrentUser(),
): Promise<void> {
  const entryRef = leaderboardEntryDocument(weekId, entry.uid);
  const batch = writeBatch(entryRef.firestore);
  batch.set(entryRef, { ...entry, weekId, updatedAt: serverTimestamp() });
  writeAudit(batch, updatedBy, "leaderboard.entry_updated", entryRef.path, entry.uid, {
    weekId,
    score: entry.score,
  });
  await batch.commit();
}
