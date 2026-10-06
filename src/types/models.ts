import type { Timestamp } from "firebase/firestore";

export type UserRole = "guest" | "member" | "admin";

export interface User {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string | null;
  role: UserRole;
}

export type FirestoreDate = Timestamp | Date;

export interface Week {
  id: string;
  number: number;
  title: string;
  description: string;
  startsAt: FirestoreDate;
  endsAt: FirestoreDate;
  published: boolean;
  createdAt: FirestoreDate;
  updatedAt: FirestoreDate;
}

export type Difficulty = "easy" | "medium" | "hard";

export interface TestCase {
  id: string;
  input: string;
  expectedOutput: string;
  isSample: boolean;
}

export interface Question {
  id: string;
  weekId: string;
  title: string;
  slug: string;
  difficulty: Difficulty;
  topics: string[];
  statement: string;
  inputFormat: string;
  outputFormat: string;
  constraints: string[];
  sampleTestCases: TestCase[];
  timeLimitMs: number;
  memoryLimitMb: number;
  points: number;
  order: number;
  published: boolean;
  createdAt: FirestoreDate;
  updatedAt: FirestoreDate;
}

export type ProgrammingLanguage = "rust" | "cpp" | "python";

export type AttemptStatus =
  "accepted" | "wrong_answer" | "compile_error" | "runtime_error" | "time_limit_exceeded";

export interface Attempt {
  id: string;
  uid: string;
  questionId: string;
  weekId: string;
  language: ProgrammingLanguage;
  sourceCode: string;
  status: AttemptStatus;
  stdout: string;
  stderr: string;
  passedCount: number;
  totalCount: number;
  durationMs: number;
  createdAt: FirestoreDate;
}

export interface Submission {
  id: string;
  uid: string;
  questionId: string;
  weekId: string;
  language: ProgrammingLanguage;
  sourceCode: string;
  status: "local";
  score: number;
  passedCount: number;
  totalCount: number;
  createdAt: FirestoreDate;
}

export interface LeaderboardEntry {
  uid: string;
  displayName: string;
  photoURL: string | null;
  score: number;
  solvedCount: number;
  rank: number;
  updatedAt: FirestoreDate;
}

export interface AppSettings {
  id: "global";
  activeWeekId: string | null;
  allowGuestQuestions: boolean;
  defaultLanguage: ProgrammingLanguage;
  updatedAt: FirestoreDate;
}
