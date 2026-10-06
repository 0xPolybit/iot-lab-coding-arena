use crate::judge::{judge, JudgeRequest, JudgeResponse};
use crate::runner::{
    detect_compilers as detect, run_code as execute, validate_source_and_input, CompileFailure,
    ExecutionStatus, RunRequest, RunResponse, TemporaryWorkspace,
};

#[tauri::command]
pub fn detect_compilers() -> Vec<crate::runner::CompilerStatus> {
    detect()
}

#[tauri::command]
pub fn run_code(request: RunRequest) -> Result<RunResponse, String> {
    execute(request)
}

#[tauri::command]
pub fn judge_submission(request: JudgeRequest) -> Result<JudgeResponse, String> {
    validate_source_and_input(&request.source_code, "")?;
    if request.test_cases.is_empty() || request.test_cases.len() > 50 {
        return Err("Judging requires between 1 and 50 test cases.".into());
    }
    if request.test_cases.iter().any(|test_case| {
        test_case.input.len() > 1024 * 1024 || test_case.expected_output.len() > 1024 * 1024
    }) {
        return Err("A test case is larger than 1 MiB.".into());
    }

    let timeout_ms = request.timeout_ms.unwrap_or(2_000).clamp(100, 10_000);
    let workspace = TemporaryWorkspace::new()?;
    judge(
        request.language,
        &request.source_code,
        &request.test_cases,
        workspace.path(),
        timeout_ms,
    )
    .map_err(compile_failure_message)
}

fn compile_failure_message(error: CompileFailure) -> String {
    if let Some(message) = error.message {
        return message;
    }
    let details = if error.stderr.trim().is_empty() {
        error.stdout
    } else {
        error.stderr
    };
    if details.trim().is_empty() {
        ExecutionStatus::CompileError.as_str().to_string()
    } else {
        details
    }
}
