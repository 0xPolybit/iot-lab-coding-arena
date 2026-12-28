mod auth;
mod commands;
mod judge;
mod languages;
mod runner;

use std::sync::Arc;

pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .manage(auth::LoginFlowState::default())
        .manage(Arc::new(runner::RunManager::default()))
        .invoke_handler(tauri::generate_handler![
            auth::loopback::auth_start_google_login,
            commands::cancel_run,
            commands::certificate::save_certificate,
            commands::detect_languages,
            commands::get_language_versions,
            commands::judge_submission,
            commands::run_code
        ])
        .run(tauri::generate_context!())
        .expect("failed to launch IoT Lab Coding Arena");
}
