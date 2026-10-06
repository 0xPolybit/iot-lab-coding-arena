import type { ProgrammingLanguage, TestCase } from "./models";

export interface CompilerStatus {
  language: ProgrammingLanguage;
  available: boolean;
  command: string | null;
}

export type ExecutionStatus =
  "success" | "compile_error" | "runtime_error" | "time_limit_exceeded" | "output_limit_exceeded";

export interface RunRequest {
  language: ProgrammingLanguage;
  sourceCode: string;
  stdin: string;
  timeoutMs?: number;
}

export interface RunResponse {
  status: ExecutionStatus;
  success: boolean;
  exitCode: number | null;
  stdout: string;
  stderr: string;
  durationMs: number;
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
    | "output_limit_exceeded";
  passedCount: number;
  totalCount: number;
  cases: CaseResult[];
  message: string | null;
}
