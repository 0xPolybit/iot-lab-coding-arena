import { addDoc, collection, doc, getDocs, serverTimestamp, setDoc } from "firebase/firestore";
import type { Difficulty, Question, User, UserRole, Week } from "../types/models";
import { db } from "./client";

export interface NewWeekInput {
  number: number;
  title: string;
  description: string;
  startsAt: Date;
  endsAt: Date;
  published: boolean;
}

export interface NewQuestionInput {
  weekId: string;
  title: string;
  difficulty: Difficulty;
  topics: string[];
  statement: string;
  inputFormat: string;
  outputFormat: string;
  constraints: string[];
  sampleTestCases: Question["sampleTestCases"];
  timeLimitMs: number;
  memoryLimitMb: number;
  points: number;
  order: number;
  published: boolean;
}

export async function createWeek(input: NewWeekInput): Promise<string> {
  const result = await addDoc(collection(db, "weeks"), {
    ...input,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return result.id;
}

export async function createQuestion(input: NewQuestionInput): Promise<string> {
  const result = await addDoc(collection(db, "questions"), {
    ...input,
    slug: input.title
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, ""),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return result.id;
}

export async function listAdminWeeks(): Promise<Week[]> {
  const result = await getDocs(collection(db, "weeks"));
  return result.docs
    .map((week) => ({ id: week.id, ...week.data() }) as Week)
    .sort((left, right) => right.number - left.number);
}

export async function listAdminUsers(): Promise<User[]> {
  const [users, roleAssignments] = await Promise.all([
    getDocs(collection(db, "users")),
    getDocs(collection(db, "userRoles")),
  ]);
  const roleByUid = new Map(
    roleAssignments.docs.map((assignment) => [assignment.id, assignment.data().role as UserRole]),
  );
  return users.docs
    .map((profile) => {
      const data = profile.data();
      return {
        uid: profile.id,
        email: String(data.email ?? ""),
        displayName: String(data.displayName ?? "Student"),
        photoURL: typeof data.photoURL === "string" ? data.photoURL : null,
        role: roleByUid.get(profile.id) ?? "guest",
      };
    })
    .sort((left, right) => left.displayName.localeCompare(right.displayName));
}

export async function assignUserRole(
  uid: string,
  role: UserRole,
  updatedBy: string,
): Promise<void> {
  await setDoc(doc(db, "userRoles", uid), {
    uid,
    role,
    updatedAt: serverTimestamp(),
    updatedBy,
  });
}
