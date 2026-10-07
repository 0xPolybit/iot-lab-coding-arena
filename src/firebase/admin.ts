import {
  doc,
  getDocs,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  writeBatch,
} from "firebase/firestore";
import { auth } from "./client";
import {
  auditLogsCollection,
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

export async function createQuestion(input: NewQuestionInput, createdBy: string): Promise<string> {
  const questionRef = doc(questionsCollection(input.weekId));
  const slug = input.title
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const batch = writeBatch(questionRef.firestore);
  batch.set(questionRef, {
    id: questionRef.id,
    ...input,
    slug,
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
    changes.title === undefined
      ? undefined
      : changes.title
          .toLowerCase()
          .normalize("NFKD")
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "");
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

export async function createJudgeTest(
  weekId: string,
  questionId: string,
  input: Pick<TestCase, "input" | "expectedOutput">,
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
  input: Pick<TestCase, "input" | "expectedOutput">,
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
  return results.docs.map((snapshot) => snapshot.data());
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
  const profileRef = userDocument(uid);
  const auditRef = doc(auditLogsCollection());

  await runTransaction(profileRef.firestore, async (transaction) => {
    const profile = await transaction.get(profileRef);
    if (!profile.exists()) throw new Error("Create the student's profile before assigning a role.");

    const previousRole = profile.data().role;
    transaction.update(profileRef, { role });
    transaction.set(publicProfileDocument(uid), {
      uid,
      displayName: profile.data().displayName,
      photoURL: profile.data().photoURL ?? null,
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
