use crate::judge::{JudgeRequest, JudgeResponse, LocalJudge};
use crate::runner::{
    detect_languages as detect, get_language_versions as versions, validate_source_and_input,
    RunManager, RunRequest, RunResponse, TemporaryWorkspace,
};
use std::sync::Arc;
use tauri::State;

#[tauri::command]
pub fn detect_languages() -> Vec<crate::runner::CompilerStatus> {
    detect()
}

#[tauri::command]
pub fn get_language_versions() -> Vec<crate::runner::LanguageVersion> {
    versions()
}

#[tauri::command]
pub async fn run_code(
    request: RunRequest,
    manager: State<'_, Arc<RunManager>>,
) -> Result<RunResponse, String> {
    let manager = Arc::clone(&manager);
    tauri::async_runtime::spawn_blocking(move || manager.run(request))
        .await
        .map_err(|error| format!("The local runner task failed: {error}"))?
}

#[tauri::command]
pub fn cancel_run(run_id: String, manager: State<'_, Arc<RunManager>>) -> bool {
    manager.cancel(&run_id)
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
    if request.test_cases.iter().any(|test_case| {
        test_case
            .time_limit_ms
            .is_some_and(|limit| !(100..=10_000).contains(&limit))
    }) {
        return Err("Per-test time limits must be between 100 and 10,000 ms.".into());
    }

    let timeout_ms = request.timeout_ms.unwrap_or(2_000).clamp(100, 10_000);
    let output_limit_bytes = request.output_limit_bytes.unwrap_or(1024 * 1024);
    let workspace = TemporaryWorkspace::new()?;
    Ok(LocalJudge::new(timeout_ms, output_limit_bytes).judge(
        request.language,
        &request.source_code,
        &request.test_cases,
        workspace.path(),
    ))
}
