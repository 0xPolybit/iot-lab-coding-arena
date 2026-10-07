import {
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  where,
  writeBatch,
} from "firebase/firestore";
import { auth } from "./client";
import {
  auditLogsCollection,
  attemptsCollection,
  judgeTestsCollection,
  leaderboardEntryDocument,
  publicProfileDocument,
  questionDocument,
  questionsCollection,
  userDocument,
  usersCollection,
  weekDocument,
  weeksCollection,
} from "./collections";
import type {
  Difficulty,
  LeaderboardEntry,
  ProgrammingLanguage,
  Question,
  QuestionExample,
  TestCase,
  User,
  UserRole,
  Week,
  WeekStatus,
} from "../types/models";

export interface NewWeekInput {
  number: number;
  title: string;
  company: string;
  companyLogoUrl: string | null;
  description: string;
  startsAt: Date;
  endsAt: Date;
  status: WeekStatus;
  penaltyMinutes: number;
}

export type UpdateWeekInput = Partial<Omit<NewWeekInput, "number">> & { number?: number };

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

export async function createWeek(input: NewWeekInput, createdBy: string): Promise<string> {
  const weekRef = doc(weeksCollection());
  const batch = writeBatch(weekRef.firestore);
  batch.set(weekRef, {
    id: weekRef.id,
    ...input,
    createdBy,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  writeAudit(batch, createdBy, "week.created", `weeks/${weekRef.id}`, weekRef.id, {
    title: input.title,
    status: input.status,
  });
  await batch.commit();
  return weekRef.id;
}

export async function updateWeek(
  weekId: string,
  changes: UpdateWeekInput,
  updatedBy = requireCurrentUser(),
): Promise<void> {
  const batch = writeBatch(weekDocument(weekId).firestore);
  batch.update(weekDocument(weekId), { ...changes, updatedAt: serverTimestamp() });
  writeAudit(batch, updatedBy, "week.updated", `weeks/${weekId}`, weekId, {
    changedFields: Object.keys(changes).join(","),
  });
  await batch.commit();
}

export async function duplicateWeek(
  weekId: string,
  createdBy = requireCurrentUser(),
): Promise<string> {
  const source = await getDoc(weekDocument(weekId));
  if (!source.exists()) throw new Error("This week no longer exists.");
  const week = source.data();
  const weeks = await listAdminWeeks();
  const nextNumber = weeks.reduce((highest, item) => Math.max(highest, item.number), 0) + 1;
  return createWeek(
    {
      number: nextNumber,
      title: `Copy of ${week.title}`.slice(0, 120),
      company: week.company,
      companyLogoUrl: week.companyLogoUrl,
      description: week.description,
      startsAt: week.startsAt instanceof Date ? week.startsAt : week.startsAt.toDate(),
      endsAt: week.endsAt instanceof Date ? week.endsAt : week.endsAt.toDate(),
      status: "draft",
      penaltyMinutes: week.penaltyMinutes,
    },
    createdBy,
  );
}

export async function deleteDraftWeekSafely(weekId: string, deletedBy = requireCurrentUser()) {
  const weekRef = weekDocument(weekId);
  const [weekSnapshot, questionSnapshot, attemptSnapshot] = await Promise.all([
    getDoc(weekRef),
    getDocs(query(questionsCollection(weekId), limit(1))),
    getDocs(query(attemptsCollection(), where("weekId", "==", weekId), limit(1))),
  ]);
  if (!weekSnapshot.exists()) throw new Error("This week no longer exists.");
  if (weekSnapshot.data().status !== "draft") throw new Error("Only draft weeks can be deleted.");
  if (!questionSnapshot.empty || !attemptSnapshot.empty) {
    throw new Error("This week has questions or attempts. Archive it instead of deleting it.");
  }

  const batch = writeBatch(weekRef.firestore);
  batch.delete(weekRef);
  writeAudit(batch, deletedBy, "week.deleted", weekRef.path, weekId, {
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

export async function listAdminWeeks(): Promise<Week[]> {
  const results = await getDocs(query(weeksCollection(), orderBy("number", "desc")));
  return results.docs.map((snapshot) => snapshot.data());
}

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
