import type { Timestamp } from "firebase/firestore";

export type UserRole = "guest" | "member" | "admin";

export type FirestoreDate = Timestamp | Date;

export interface User {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string | null;
  role: UserRole;
  /** Points to the append-only audit record for the latest admin role change. */
  roleChangeAuditId?: string;
  createdAt: FirestoreDate;
  lastLoginAt: FirestoreDate;
}

/** Legacy availability states remain readable from previously published weeks. */
export type CompanySheetStatus =
  "draft" | "scheduled" | "active" | "completed" | "archived" | "published";
export type WeekStatus = CompanySheetStatus;

/**
 * A company interview sheet. The collection path remains `weeks/{id}` for
 * compatibility with existing questions, drafts, and attempts.
 */
export interface CompanySheet {
  id: string;
  /** Legacy ordering field from the weekly contest model. */
  number?: number;
  title: string;
  company: string;
  companyLogoUrl: string | null;
  description: string;
  /** Legacy schedule fields remain readable for previously published weeks. */
  startsAt?: FirestoreDate;
  endsAt?: FirestoreDate;
  status: CompanySheetStatus;
  /** Legacy field; time-based standings no longer apply a penalty. */
  penaltyMinutes?: number;
  createdBy: string;
  createdAt: FirestoreDate;
  updatedAt: FirestoreDate;
}

/** Compatibility alias for records and paths created by earlier releases. */
export type Week = CompanySheet;

export type Difficulty = "easy" | "medium" | "hard";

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
  methodName: string;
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

export interface AppSettings {
  id: "settings";
  activeWeekId: string | null;
  allowGuestQuestions: boolean;
  defaultLanguage: ProgrammingLanguage;
  updatedAt: FirestoreDate;
  updatedBy: string;
}

export interface BootstrapDocument {
  id: "bootstrap";
  initialized: true;
  adminUid: string;
  adminEmail: string;
  initializedAt: FirestoreDate;
  auditLogId: string;
}

export interface AuditLog {
  id: string;
  actorUid: string;
  action: string;
  targetPath: string;
  targetId: string;
  metadata: Record<string, string | number | boolean | null>;
  createdAt: FirestoreDate;
  targetUid?: string;
  targetEmail?: string;
  oldRole?: UserRole;
  newRole?: UserRole;
  performedBy?: string;
  performedAt?: FirestoreDate;
}
