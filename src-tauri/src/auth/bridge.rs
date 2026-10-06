use serde::Serialize;
use std::sync::Mutex;
use tauri::State;

#[derive(Default)]
pub struct AuthBridgeState {
    id_token: Mutex<Option<String>>,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct AuthBridgeStatus {
    authenticated: bool,
}

#[tauri::command]
pub fn auth_bridge_set_session(
    state: State<'_, AuthBridgeState>,
    id_token: String,
) -> Result<AuthBridgeStatus, String> {
    if id_token.trim().is_empty() || id_token.len() > 16_384 {
        return Err("The Firebase ID token is missing or too large.".into());
    }

    *state
        .id_token
        .lock()
        .map_err(|_| "The local authentication bridge is unavailable.".to_string())? =
        Some(id_token);

    Ok(AuthBridgeStatus {
        authenticated: true,
    })
}

#[tauri::command]
pub fn auth_bridge_clear_session(state: State<'_, AuthBridgeState>) -> Result<(), String> {
    *state
        .id_token
        .lock()
        .map_err(|_| "The local authentication bridge is unavailable.".to_string())? = None;
    Ok(())
}

#[tauri::command]
pub fn auth_bridge_status(state: State<'_, AuthBridgeState>) -> Result<AuthBridgeStatus, String> {
    let authenticated = state
        .id_token
        .lock()
        .map_err(|_| "The local authentication bridge is unavailable.".to_string())?
        .is_some();
    Ok(AuthBridgeStatus { authenticated })
}
