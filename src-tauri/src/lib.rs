mod auth;
mod commands;
mod judge;
mod languages;
mod runner;

pub fn run() {
    tauri::Builder::default()
        .manage(auth::LoginFlowState::default())
        .invoke_handler(tauri::generate_handler![
            auth::loopback::auth_start_google_login,
            commands::detect_compilers,
            commands::judge_submission,
            commands::run_code
        ])
        .run(tauri::generate_context!())
        .expect("failed to launch IoT Lab Coding Arena");
}
