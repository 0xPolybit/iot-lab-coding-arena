use crate::languages::ProgrammingLanguage;
use crate::runner::{run_program, CompileFailure, CompiledProgram, ExecutionStatus};
use serde::{Deserialize, Serialize};
use std::path::Path;

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct TestCaseInput {
    pub input: String,
    pub expected_output: String,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct JudgeRequest {
    pub language: ProgrammingLanguage,
    pub source_code: String,
    pub test_cases: Vec<TestCaseInput>,
    pub timeout_ms: Option<u64>,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct CaseResult {
    pub passed: bool,
    pub stdout: String,
    pub stderr: String,
    pub duration_ms: u64,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct JudgeResponse {
    pub status: String,
    pub passed_count: usize,
    pub total_count: usize,
    pub cases: Vec<CaseResult>,
    pub message: Option<String>,
}

pub fn judge(
    language: ProgrammingLanguage,
    source_code: &str,
    test_cases: &[TestCaseInput],
    workspace: &Path,
    timeout_ms: u64,
) -> Result<JudgeResponse, CompileFailure> {
    let program = CompiledProgram::compile(language, source_code, workspace)?;
    let mut results = Vec::with_capacity(test_cases.len());

    for test_case in test_cases {
        let result = run_program(&program, &test_case.input, workspace, timeout_ms);
        let passed = result.status == ExecutionStatus::Success
            && normalize_output(&result.stdout) == normalize_output(&test_case.expected_output);
        let status = result.status;
        let message = result.message;

        results.push(CaseResult {
            passed,
            stdout: result.stdout,
            stderr: result.stderr,
            duration_ms: result.runtime_ms,
        });

        if status != ExecutionStatus::Success {
            return Ok(JudgeResponse {
                status: status.as_judge_str().to_string(),
                passed_count: results.iter().filter(|case| case.passed).count(),
                total_count: test_cases.len(),
                cases: results,
                message,
            });
        }
    }

    let passed_count = results.iter().filter(|case| case.passed).count();
    Ok(JudgeResponse {
        status: if passed_count == test_cases.len() {
            "accepted".into()
        } else {
            "wrong_answer".into()
        },
        passed_count,
        total_count: test_cases.len(),
        cases: results,
        message: None,
    })
}

pub fn normalize_output(output: &str) -> String {
    output.split_whitespace().collect::<Vec<_>>().join(" ")
}
