use crate::languages::ProgrammingLanguage;
use crate::runner::{run_program_cancellable, CompiledProgram, ExecutionStatus};
use serde::{Deserialize, Serialize};
use std::path::Path;
use std::sync::atomic::AtomicBool;

const MAX_JUDGE_OUTPUT_BYTES: usize = 1024 * 1024;

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct TestCaseInput {
    pub input: String,
    pub expected_output: String,
    pub time_limit_ms: Option<u64>,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct JudgeRequest {
    pub run_id: String,
    pub language: ProgrammingLanguage,
    pub source_code: String,
    pub test_cases: Vec<TestCaseInput>,
    pub timeout_ms: Option<u64>,
    pub output_limit_bytes: Option<usize>,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct CaseResult {
    pub passed: bool,
    pub status: JudgeStatus,
    pub stdout: String,
    pub stderr: String,
    pub duration_ms: u64,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize)]
#[serde(rename_all = "SCREAMING_SNAKE_CASE")]
pub enum JudgeStatus {
    Accepted,
    WrongAnswer,
    CompileError,
    RuntimeError,
    TimeLimitExceeded,
    OutputLimitExceeded,
    Cancelled,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct JudgeResponse {
    pub status: JudgeStatus,
    pub passed_count: usize,
    pub failed_tests: usize,
    pub total_count: usize,
    pub runtime_ms: u64,
    pub compile_output: String,
    pub cases: Vec<CaseResult>,
    pub message: Option<String>,
}

/// Runs client-provided test definitions on the local machine. This is useful
/// feedback for students, not a trusted or tamper-proof contest judge.
pub struct LocalJudge {
    timeout_ms: u64,
    output_limit_bytes: usize,
}

impl LocalJudge {
    pub fn new(timeout_ms: u64, output_limit_bytes: usize) -> Self {
        Self {
            timeout_ms: timeout_ms.clamp(100, 10_000),
            output_limit_bytes: output_limit_bytes.clamp(1, 1024 * 1024),
        }
    }

    #[cfg(test)]
    pub fn judge(
        &self,
        language: ProgrammingLanguage,
        source_code: &str,
        test_cases: &[TestCaseInput],
        workspace: &Path,
    ) -> JudgeResponse {
        self.judge_cancellable(language, source_code, test_cases, workspace, None)
    }

    pub fn judge_cancellable(
        &self,
        language: ProgrammingLanguage,
        source_code: &str,
        test_cases: &[TestCaseInput],
        workspace: &Path,
        cancellation: Option<&AtomicBool>,
    ) -> JudgeResponse {
        let program = match CompiledProgram::compile_cancellable(
            language,
            source_code,
            workspace,
            cancellation,
        ) {
            Ok(program) => program,
            Err(error) => {
                let status = match error.status {
                    ExecutionStatus::TimeLimitExceeded => JudgeStatus::TimeLimitExceeded,
                    ExecutionStatus::OutputLimitExceeded => JudgeStatus::OutputLimitExceeded,
                    ExecutionStatus::Cancelled => JudgeStatus::Cancelled,
                    ExecutionStatus::RuntimeError => JudgeStatus::RuntimeError,
                    ExecutionStatus::Success
                    | ExecutionStatus::CompileError
                    | ExecutionStatus::CompilerNotFound => JudgeStatus::CompileError,
                };
                return JudgeResponse {
                    status,
                    passed_count: 0,
                    failed_tests: if status == JudgeStatus::CompileError {
                        0
                    } else {
                        test_cases.len()
                    },
                    total_count: test_cases.len(),
                    runtime_ms: 0,
                    compile_output: error.output(),
                    cases: Vec::new(),
                    message: error.message,
                };
            }
        };

        let mut results = Vec::with_capacity(test_cases.len());
        let mut runtime_ms = 0_u64;
        let mut captured_output_bytes = 0_usize;
        let mut overall_status = None;
        let mut message = None;

        for test_case in test_cases {
            let remaining_output = MAX_JUDGE_OUTPUT_BYTES.saturating_sub(captured_output_bytes);
            let result = run_program_cancellable(
                &program,
                &test_case.input,
                workspace,
                test_case
                    .time_limit_ms
                    .unwrap_or(self.timeout_ms)
                    .clamp(100, 10_000),
                self.output_limit_bytes.min(remaining_output),
                cancellation,
            );
            runtime_ms = runtime_ms.saturating_add(result.runtime_ms);
            let case_output_bytes = result.stdout.len().saturating_add(result.stderr.len());
            captured_output_bytes = captured_output_bytes.saturating_add(case_output_bytes);
            let case_status = if case_output_bytes > remaining_output {
                JudgeStatus::OutputLimitExceeded
            } else {
                match result.status {
                    ExecutionStatus::Success => {
                        if normalize_output(&result.stdout)
                            == normalize_output(&test_case.expected_output)
                        {
                            JudgeStatus::Accepted
                        } else {
                            JudgeStatus::WrongAnswer
                        }
                    }
                    ExecutionStatus::TimeLimitExceeded => JudgeStatus::TimeLimitExceeded,
                    ExecutionStatus::OutputLimitExceeded => JudgeStatus::OutputLimitExceeded,
                    ExecutionStatus::Cancelled => JudgeStatus::Cancelled,
                    ExecutionStatus::CompileError
                    | ExecutionStatus::RuntimeError
                    | ExecutionStatus::CompilerNotFound => JudgeStatus::RuntimeError,
                }
            };
            let passed = case_status == JudgeStatus::Accepted;
            if !passed
                && overall_status.is_none_or(|status| {
                    judge_status_priority(case_status) > judge_status_priority(status)
                })
            {
                overall_status = Some(case_status);
                message = result.message.clone();
            }
            let cancelled = case_status == JudgeStatus::Cancelled;
            results.push(CaseResult {
                passed,
                status: case_status,
                stdout: result.stdout,
                stderr: result.stderr,
                duration_ms: result.runtime_ms,
            });

            if cancelled {
                break;
            }
        }

        response(
            overall_status.unwrap_or(JudgeStatus::Accepted),
            results,
            test_cases.len(),
            runtime_ms,
            program.compile_output().to_string(),
            message,
        )
    }
}

fn judge_status_priority(status: JudgeStatus) -> u8 {
    match status {
        JudgeStatus::Accepted => 0,
        JudgeStatus::WrongAnswer => 1,
        JudgeStatus::RuntimeError => 2,
        JudgeStatus::TimeLimitExceeded => 3,
        JudgeStatus::OutputLimitExceeded => 4,
        JudgeStatus::Cancelled => 5,
        JudgeStatus::CompileError => 6,
    }
}

fn response(
    status: JudgeStatus,
    cases: Vec<CaseResult>,
    total_count: usize,
    runtime_ms: u64,
    compile_output: String,
    message: Option<String>,
) -> JudgeResponse {
    let passed_count = cases.iter().filter(|case| case.passed).count();
    let failed_tests = cases.iter().filter(|case| !case.passed).count();
    JudgeResponse {
        status,
        passed_count,
        failed_tests,
        total_count,
        runtime_ms,
        compile_output,
        cases,
        message,
    }
}

/// Comparison rules: normalize CRLF and bare CR to LF, remove spaces/tabs at
/// each line's end, and ignore final newlines. Internal whitespace is exact.
pub fn normalize_output(output: &str) -> String {
    output
        .replace("\r\n", "\n")
        .replace('\r', "\n")
        .split('\n')
        .map(|line| line.trim_end_matches([' ', '\t']))
        .collect::<Vec<_>>()
        .join("\n")
        .trim_end_matches('\n')
        .to_string()
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::runner::{language_available, TemporaryWorkspace};

    fn test_case(expected_output: &str) -> Vec<TestCaseInput> {
        vec![TestCaseInput {
            input: "".into(),
            expected_output: expected_output.into(),
            time_limit_ms: None,
        }]
    }

    #[test]
    fn normalization_only_ignores_line_endings_trailing_line_whitespace_and_final_newlines() {
        assert_eq!(normalize_output("answer  \r\n\r\n"), "answer");
        assert_eq!(normalize_output("two words\t \n"), "two words");
        assert_ne!(
            normalize_output("two  words"),
            normalize_output("two words")
        );
    }

    #[test]
    fn local_judge_accepts_matching_output() {
        if !language_available(ProgrammingLanguage::Python) {
            return;
        }
        let workspace = TemporaryWorkspace::new().unwrap();
        let result = LocalJudge::new(1_000, 16_384).judge(
            ProgrammingLanguage::Python,
            "print('answer')\n",
            &test_case("answer  \r\n"),
            workspace.path(),
        );
        assert!(matches!(result.status, JudgeStatus::Accepted));
        assert_eq!(result.passed_count, 1);
        assert_eq!(result.failed_tests, 0);
    }

    #[test]
    fn local_judge_runs_every_test_after_a_wrong_answer() {
        if !language_available(ProgrammingLanguage::Python) {
            return;
        }
        let workspace = TemporaryWorkspace::new().unwrap();
        let tests = vec![
            TestCaseInput {
                input: String::new(),
                expected_output: "wrong".into(),
                time_limit_ms: None,
            },
            TestCaseInput {
                input: String::new(),
                expected_output: "answer".into(),
                time_limit_ms: None,
            },
        ];
        let result = LocalJudge::new(1_000, 16_384).judge(
            ProgrammingLanguage::Python,
            "print('answer')\n",
            &tests,
            workspace.path(),
        );
        assert!(matches!(result.status, JudgeStatus::WrongAnswer));
        assert_eq!(result.cases.len(), 2);
        assert_eq!(result.passed_count, 1);
        assert_eq!(result.failed_tests, 1);
    }

    #[test]
    fn local_judge_reports_compile_failure_as_a_result() {
        if !language_available(ProgrammingLanguage::Cpp) {
            return;
        }
        let workspace = TemporaryWorkspace::new().unwrap();
        let result = LocalJudge::new(1_000, 16_384).judge(
            ProgrammingLanguage::Cpp,
            "not valid C++",
            &test_case(""),
            workspace.path(),
        );
        assert!(matches!(result.status, JudgeStatus::CompileError));
        assert_eq!(result.failed_tests, 0);
        assert!(!result.compile_output.is_empty());
    }

    #[test]
    fn local_judge_enforces_per_test_timeout_and_output_limit() {
        if !language_available(ProgrammingLanguage::Python) {
            return;
        }
        let timeout_workspace = TemporaryWorkspace::new().unwrap();
        let timeout = LocalJudge::new(100, 16_384).judge(
            ProgrammingLanguage::Python,
            "while True: pass\n",
            &test_case(""),
            timeout_workspace.path(),
        );
        assert!(matches!(timeout.status, JudgeStatus::TimeLimitExceeded));

        let output_workspace = TemporaryWorkspace::new().unwrap();
        let output = LocalJudge::new(1_000, 4096).judge(
            ProgrammingLanguage::Python,
            "while True: print('x' * 8192)\n",
            &test_case(""),
            output_workspace.path(),
        );
        assert!(matches!(output.status, JudgeStatus::OutputLimitExceeded));
    }

    #[test]
    fn local_judge_caps_captured_output_across_all_cases() {
        if !language_available(ProgrammingLanguage::Python) {
            return;
        }
        let workspace = TemporaryWorkspace::new().unwrap();
        let tests = vec![
            TestCaseInput {
                input: String::new(),
                expected_output: "x".repeat(600_000),
                time_limit_ms: None,
            },
            TestCaseInput {
                input: String::new(),
                expected_output: "x".repeat(600_000),
                time_limit_ms: None,
            },
        ];
        let result = LocalJudge::new(1_000, 700_000).judge(
            ProgrammingLanguage::Python,
            "import sys; sys.stdout.write('x' * 600000)\n",
            &tests,
            workspace.path(),
        );
        assert!(matches!(result.status, JudgeStatus::OutputLimitExceeded));
        assert!(
            result
                .cases
                .iter()
                .map(|case| case.stdout.len() + case.stderr.len())
                .sum::<usize>()
                <= MAX_JUDGE_OUTPUT_BYTES
        );
    }

    #[test]
    fn local_judge_uses_a_test_specific_timeout_override() {
        if !language_available(ProgrammingLanguage::Python) {
            return;
        }
        let workspace = TemporaryWorkspace::new().unwrap();
        let tests = vec![TestCaseInput {
            input: String::new(),
            expected_output: String::new(),
            time_limit_ms: Some(100),
        }];
        let result = LocalJudge::new(2_000, 16_384).judge(
            ProgrammingLanguage::Python,
            "while True: pass\n",
            &tests,
            workspace.path(),
        );
        assert!(matches!(result.status, JudgeStatus::TimeLimitExceeded));
        assert!(
            result.runtime_ms < 1_500,
            "override was not applied: {} ms",
            result.runtime_ms
        );
    }
}
