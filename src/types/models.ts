import type { Timestamp } from "firebase/firestore";

export type UserRole = "guest" | "member" | "admin";

export type FirestoreDate = Timestamp | Date;

export interface User {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string | null;
  role: UserRole;
  createdAt: FirestoreDate;
  lastLoginAt: FirestoreDate;
}

/** Every sheet comes from the public catalog, so it is always published. */
export type CompanySheetStatus = "published";

/** A company interview sheet, loaded from the GitHub-backed catalog. */
export interface CompanySheet {
  id: string;
  title: string;
  company: string;
  companyLogoUrl: string | null;
  description: string;
  status: CompanySheetStatus;
  createdBy: string;
  createdAt: FirestoreDate;
  updatedAt: FirestoreDate;
}

export type Difficulty = "easy" | "medium" | "hard";

export type OutputComparisonStrategy = "unordered-outer" | "unordered-deep" | "gray-code";

export type ProgrammingLanguage = "rust" | "cpp" | "python" | "java" | "javascript";

export interface QuestionExample {
  input: string;
  expectedOutput: string;
  explanation?: string;
  timeLimitMs?: number | null;
}

export interface FunctionParameter {
  name: string;
  type: string;
}

/** Local function-call contract used by GitHub company sheets. */
export interface FunctionSignature {
  /** `raw` is reserved for SQL/design questions without a normal function signature. */
  mode: "function" | "raw";
  className: string;
  methodName?: string;
  parameters: FunctionParameter[];
  returnType: string;
}

export interface Question {
  id: string;
  weekId: string;
  title: string;
  slug: string;
  description: string;
  inputFormat: string;
  outputFormat: string;
  difficulty: Difficulty;
  topics: string[];
  constraints: string[];
  examples: QuestionExample[];
  functionSignature?: FunctionSignature;
  /** Some function questions accept multiple valid output orderings or encodings. */
  comparisonStrategy?: OutputComparisonStrategy;
  /** Exact LeetCode editor snippets, keyed by this app's language ids. */
  starterSnippets?: Partial<Record<ProgrammingLanguage, string>>;
  starterCode: Partial<Record<ProgrammingLanguage, string>>;
  allowedLanguages: ProgrammingLanguage[];
  order: number;
  points: number;
  timeLimitMs: number;
  outputLimitBytes: number;
  published: boolean;
  archived?: boolean;
  createdBy: string;
  createdAt: FirestoreDate;
  updatedAt: FirestoreDate;
}

export interface TestCase {
  id: string;
  input: string;
  expectedOutput: string;
  isHidden: boolean;
  order?: number;
  timeLimitMs?: number | null;
  createdBy: string;
  createdAt: FirestoreDate;
  updatedAt: FirestoreDate;
}

export type AttemptStatus = "in_progress" | "solved" | "abandoned";

/** Latest saved code per language. Each entry is capped by the Firestore rules. */
export type AttemptDrafts = Partial<Record<ProgrammingLanguage, string>>;

/** The owner's saved code for one attempt, stored at users/{uid}/drafts/{attemptId}. */
export interface AttemptDraftDocument {
  /** The attempt this draft belongs to. It is the document ID, so it is never written as a field. */
  attemptId: string;
  drafts: AttemptDrafts;
  updatedAt?: FirestoreDate;
}

/** Immutable owner-only source snapshot paired with the accepted local-judge result. */
export interface AcceptedSolutionSnapshot {
  submissionId: string;
  attemptId: string;
  uid: string;
  weekId: string;
  questionId: string;
  language: ProgrammingLanguage;
  status: "ACCEPTED";
  sourceCode: string;
  runtimeMs: number;
  score: number;
  passedTests: number;
  totalTests: number;
  submittedAt: FirestoreDate;
}

export interface Attempt {
  id: string;
  uid: string;
  weekId: string;
  questionId: string;
  /** Active time accumulated across question sessions, in milliseconds. */
  elapsedMs?: number;
  /** Legacy field retained for reading attempts created by older app versions. */
  startedAt?: FirestoreDate;
  solvedAt: FirestoreDate | null;
  failedSubmissions: number;
  /** Best client-reported points awarded for this question, bounded by its point value in Rules. */
  score?: number;
  /** Server time when the best score was first reached; used for leaderboard elapsed-time ties. */
  scoreAt?: FirestoreDate | null;
  status: AttemptStatus;
  language: ProgrammingLanguage;
  /** Legacy field retained for reading attempts created by older app versions. */
  lastHeartbeatAt?: FirestoreDate | null;
  lastSubmissionId?: string | null;
  updatedAt?: FirestoreDate;
}

export type JudgeSubmissionStatus =
  | "ACCEPTED"
  | "WRONG_ANSWER"
  | "COMPILE_ERROR"
  | "RUNTIME_ERROR"
  | "TIME_LIMIT_EXCEEDED"
  | "OUTPUT_LIMIT_EXCEEDED";

export interface Submission {
  id: string;
  attemptId?: string;
  uid: string;
  weekId: string;
  questionId: string;
  language: ProgrammingLanguage;
  status: JudgeSubmissionStatus | "local";
  runtimeMs?: number;
  elapsedMs?: number;
  score?: number;
  failedTests?: number;
  passedTests?: number;
  totalTests?: number;
  submittedAt?: FirestoreDate;
  /** Legacy fields from pre-judge-result submissions. */
  sourceCode?: string;
  passedCount?: number;
  totalCount?: number;
  createdAt?: FirestoreDate;
}

export interface LeaderboardEntry {
  uid: string;
  weekId: string;
  displayName: string;
  photoURL: string | null;
  score: number;
  solvedCount: number;
  rank: number;
  updatedAt: FirestoreDate;
}

export interface LeaderboardQuestionStat {
  sheetId: string;
  questionId: string;
  canonicalKey: string;
  score: number;
  elapsedMs: number;
  solved: boolean;
}

export interface LeaderboardSnapshotEntry {
  uid: string;
  displayName: string;
  photoURL: string | null;
  role: UserRole | null;
  questionStats: LeaderboardQuestionStat[];
  sheetRanks: Record<string, number>;
  updatedAt: FirestoreDate;
}

export interface LeaderboardSnapshotMetadata {
  id: "overall";
  scopeId: "overall";
  schemaVersion: 1;
  generation: string;
  participantCount: number;
  sheetIds: string[];
  updatedAt: FirestoreDate;
}

export interface LeaderboardSnapshotResult {
  standings: LeaderboardStanding[];
  updatedAt: FirestoreDate | null;
  available: boolean;
}

/** Public, non-sensitive identity fields used by sheet and overall standings. */
export interface PublicProfile {
  uid: string;
  displayName: string;
  photoURL: string | null;
  role: UserRole;
  updatedAt: FirestoreDate;
}

export interface LeaderboardStanding {
  uid: string;
  weekId: string;
  displayName: string;
  photoURL: string | null;
  role: UserRole | null;
  score: number;
  solvedCount: number;
  totalElapsedMs: number;
  rank: number;
}

export interface BootstrapDocument {
  id: "bootstrap";
  initialized: true;
  adminUid: string;
  adminEmail: string;
  initializedAt: FirestoreDate;
}

/** Set by the owner in the Firebase console. Clients only read it. */
export interface ReleaseDocument {
  id: "release";
  version: string;
  updatedAt: FirestoreDate;
}
