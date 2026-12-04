import type { OutputComparisonStrategy, ProgrammingLanguage, TestCase } from "./models";

export interface CompilerStatus {
  language: ProgrammingLanguage;
  name: string;
  extension: string;
  available: boolean;
  command: string | null;
  version: string | null;
  diagnostic: string | null;
}

export type ExecutionStatus =
  | "SUCCESS"
  | "COMPILE_ERROR"
  | "RUNTIME_ERROR"
  | "TIME_LIMIT_EXCEEDED"
  | "OUTPUT_LIMIT_EXCEEDED"
  | "CANCELLED"
  | "COMPILER_NOT_FOUND";

export interface LanguageVersion {
  language: ProgrammingLanguage;
  name: string;
  version: string | null;
}

export interface RunRequest {
  runId: string;
  language: ProgrammingLanguage;
  sourceCode: string;
  stdin: string;
  timeoutMs?: number;
  outputLimitBytes?: number;
}

export interface RunResponse {
  status: ExecutionStatus;
  success: boolean;
  exitCode: number | null;
  stdout: string;
  stderr: string;
  compileOutput: string;
  runtimeMs: number;
  message: string | null;
}

export interface JudgeRequest {
  runId: string;
  language: ProgrammingLanguage;
  sourceCode: string;
  testCases: (Pick<TestCase, "input" | "expectedOutput" | "timeLimitMs"> & {
    comparisonStrategy?: OutputComparisonStrategy | "json" | "raw";
    resultType?: string;
  })[];
  timeoutMs?: number;
  outputLimitBytes?: number;
}

export interface CaseResult {
  passed: boolean;
  status:
    | "ACCEPTED"
    | "WRONG_ANSWER"
    | "RUNTIME_ERROR"
    | "TIME_LIMIT_EXCEEDED"
    | "OUTPUT_LIMIT_EXCEEDED"
    | "CANCELLED";
  stdout: string;
  stderr: string;
  durationMs: number;
}

export interface JudgeResponse {
  status:
    | "ACCEPTED"
    | "WRONG_ANSWER"
    | "COMPILE_ERROR"
    | "RUNTIME_ERROR"
    | "TIME_LIMIT_EXCEEDED"
    | "OUTPUT_LIMIT_EXCEEDED"
    | "CANCELLED";
  passedCount: number;
  failedTests: number;
  totalCount: number;
  runtimeMs: number;
  compileOutput: string;
  cases: CaseResult[];
  message: string | null;
}
