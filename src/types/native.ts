import type { ProgrammingLanguage, TestCase } from "./models";

export interface CompilerStatus {
  language: ProgrammingLanguage;
  name: string;
  extension: string;
  available: boolean;
  command: string | null;
  version: string | null;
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
  language: ProgrammingLanguage;
  sourceCode: string;
  testCases: Pick<TestCase, "input" | "expectedOutput">[];
  timeoutMs?: number;
}

export interface CaseResult {
  passed: boolean;
  stdout: string;
  stderr: string;
  durationMs: number;
}

export interface JudgeResponse {
  status:
    | "accepted"
    | "wrong_answer"
    | "compile_error"
    | "runtime_error"
    | "time_limit_exceeded"
    | "output_limit_exceeded"
    | "compiler_not_found"
    | "cancelled";
  passedCount: number;
  totalCount: number;
  cases: CaseResult[];
  message: string | null;
}
