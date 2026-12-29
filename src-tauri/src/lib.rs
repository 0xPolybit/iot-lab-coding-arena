mod auth;
mod commands;
mod judge;
mod languages;
mod runner;

use std::sync::Arc;
use tauri::Manager;

pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_single_instance::init(|app, _, _| {
            if let Some(window) = app.get_webview_window("main") {
                let _ = window.unminimize();
                let _ = window.set_focus();
            }
        }))
        .plugin(tauri_plugin_deep_link::init())
        .plugin(tauri_plugin_opener::init())
        .setup(|_app| {
            #[cfg(target_os = "linux")]
            if _app.env().appimage.is_some() {
                use tauri_plugin_deep_link::DeepLinkExt;
                if let Err(error) = _app.deep_link().register_all() {
                    eprintln!("Could not register AppImage problem links: {error}");
                }
            }
            Ok(())
        })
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
