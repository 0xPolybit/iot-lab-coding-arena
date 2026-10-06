mod auth;
mod commands;
mod judge;
mod languages;
mod runner;

pub fn run() {
    tauri::Builder::default()
        .manage(auth::bridge::AuthBridgeState::default())
        .invoke_handler(tauri::generate_handler![
            auth::bridge::auth_bridge_clear_session,
            auth::bridge::auth_bridge_set_session,
            auth::bridge::auth_bridge_status,
            commands::detect_compilers,
            commands::judge_submission,
            commands::run_code
        ])
        .run(tauri::generate_context!())
        .expect("failed to launch IoT Lab Coding Arena");
}
