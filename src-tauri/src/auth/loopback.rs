use serde::{Deserialize, Serialize};
use std::io::{Read, Write};
use std::net::{TcpListener, TcpStream};
use std::ops::{Deref, DerefMut};
use std::process::Command;
use std::sync::{
    atomic::{compiler_fence, AtomicBool, Ordering},
    Arc,
};
use std::thread;
use std::time::{Duration, Instant};
use tauri::State;

const LOGIN_TIMEOUT: Duration = Duration::from_secs(300);
const DUPLICATE_CALLBACK_WINDOW: Duration = Duration::from_millis(350);
const REQUEST_TIMEOUT: Duration = Duration::from_secs(5);
const MAX_REQUEST_BYTES: usize = 64 * 1024;
const MAX_HEADER_BYTES: usize = 8 * 1024;
#[derive(Default)]
pub struct LoginFlowState(Arc<AtomicBool>);

#[derive(Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct FirebaseAuthConfig {
    api_key: String,
    auth_domain: String,
    project_id: String,
    app_id: String,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct LoopbackCredential {
    id_token: String,
}

impl Drop for LoopbackCredential {
    fn drop(&mut self) {
        zeroize_string(&mut self.id_token);
    }
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct CallbackPayload {
    state: String,
    id_token: Option<String>,
    error: Option<String>,
}

impl Drop for CallbackPayload {
    fn drop(&mut self) {
        zeroize_string(&mut self.state);
        if let Some(value) = &mut self.id_token {
            zeroize_string(value);
        }
    }
}

struct LoginState {
    expected: String,
    callback_consumed: bool,
}

impl LoginState {
    fn consume_callback(&mut self, candidate: &str) -> Result<(), CallbackError> {
        if self.callback_consumed {
            return Err(CallbackError::Duplicate);
        }
        if candidate != self.expected {
            return Err(CallbackError::InvalidState);
        }
        self.callback_consumed = true;
        Ok(())
    }
}

impl Drop for LoginState {
    fn drop(&mut self) {
        zeroize_string(&mut self.expected);
    }
}

enum CallbackError {
    InvalidState,
    Duplicate,
}

struct FlowLease(Arc<AtomicBool>);

impl Drop for FlowLease {
    fn drop(&mut self) {
        self.0.store(false, Ordering::Release);
    }
}

#[tauri::command]
pub async fn auth_start_google_login(
    firebase_config: FirebaseAuthConfig,
    state: State<'_, LoginFlowState>,
) -> Result<LoopbackCredential, String> {
    if state
        .0
        .compare_exchange(false, true, Ordering::AcqRel, Ordering::Acquire)
        .is_err()
    {
        return Err("A Google sign-in session is already in progress.".into());
    }

    let active_flow = Arc::clone(&state.0);
    tauri::async_runtime::spawn_blocking(move || {
        let _lease = FlowLease(active_flow);
        run_loopback_login(firebase_config)
    })
    .await
    .map_err(|_| "The local sign-in session stopped unexpectedly.".to_string())?
}

fn run_loopback_login(config: FirebaseAuthConfig) -> Result<LoopbackCredential, String> {
    validate_config(&config)?;
    let listener = bind_loopback_listener()
        .map_err(|_| "Could not start the local sign-in listener. Please try again.".to_string())?;
    listener
        .set_nonblocking(true)
        .map_err(|_| "Could not prepare the local sign-in listener.".to_string())?;
    let port = listener
        .local_addr()
        .map_err(|_| "Could not determine the local sign-in port.".to_string())?
        .port();

    let state_value = create_auth_state()?;
    let mut session = LoginState {
        expected: state_value.clone(),
        callback_consumed: false,
    };
    let login_url = format!("http://localhost:{port}/login?state={state_value}");
    open_system_browser(&login_url)?;

    let deadline = Instant::now() + LOGIN_TIMEOUT;
    let mut result = None;
    let mut grace_deadline = None;
    while Instant::now() < deadline {
        if grace_deadline.is_some_and(|until| Instant::now() >= until) {
            break;
        }

        match listener.accept() {
            Ok((mut stream, _)) => {
                if let Ok(mut request) = read_request(&mut stream) {
                    let response = handle_request(
                        &mut request,
                        port,
                        &config,
                        &mut session,
                        &mut result,
                        &mut grace_deadline,
                    );
                    write_response(&mut stream, response);
                }
            }
            Err(error) if error.kind() == std::io::ErrorKind::WouldBlock => {
                thread::sleep(Duration::from_millis(35));
            }
            Err(_) => {
                return Err(
                    "The local sign-in connection was interrupted. Please try again.".into(),
                )
            }
        }
    }

    match result {
        Some(Ok(credential)) => Ok(credential),
        Some(Err(message)) => Err(message),
        None => {
            Err("Google sign-in timed out. Start again to open a fresh sign-in session.".into())
        }
    }
}

fn bind_loopback_listener() -> std::io::Result<TcpListener> {
    TcpListener::bind(("127.0.0.1", 0))
}

fn validate_config(config: &FirebaseAuthConfig) -> Result<(), String> {
    let fields = [
        config.api_key.as_str(),
        config.auth_domain.as_str(),
        config.project_id.as_str(),
        config.app_id.as_str(),
    ];
    if fields
        .iter()
        .any(|value| value.trim().is_empty() || value.len() > 512)
    {
        return Err("Firebase sign-in configuration is incomplete.".into());
    }
    Ok(())
}

fn create_auth_state() -> Result<String, String> {
    let mut bytes = [0_u8; 32];
    getrandom::fill(&mut bytes)
        .map_err(|_| "Could not create a secure sign-in session. Please try again.".to_string())?;
    Ok(bytes.iter().map(|byte| format!("{byte:02x}")).collect())
}

fn open_system_browser(url: &str) -> Result<(), String> {
    #[cfg(target_os = "windows")]
    let result = Command::new("cmd").args(["/C", "start", "", url]).spawn();

    #[cfg(target_os = "macos")]
    let result = Command::new("open").arg(url).spawn();

    #[cfg(all(unix, not(target_os = "macos")))]
    let result = Command::new("xdg-open").arg(url).spawn();

    result
        .map(|_| ())
        .map_err(|_| "Could not open the system browser for Google sign-in.".to_string())
}

struct HttpRequest {
    method: String,
    path: String,
    headers: Vec<(String, String)>,
    body: Vec<u8>,
}

impl Drop for HttpRequest {
    fn drop(&mut self) {
        zeroize_string(&mut self.path);
        zeroize_bytes(&mut self.body);
        for (name, value) in &mut self.headers {
            zeroize_string(name);
            zeroize_string(value);
        }
        zeroize_string(&mut self.method);
    }
}

fn zeroize_string(value: &mut String) {
    // SAFETY: replacing every byte with NUL keeps valid UTF-8.
    zeroize_bytes(unsafe { value.as_mut_vec() });
}

fn zeroize_bytes(bytes: &mut [u8]) {
    for byte in bytes {
        // SAFETY: each pointer is valid and uniquely borrowed for this write.
        unsafe { std::ptr::write_volatile(byte, 0) };
    }
    compiler_fence(Ordering::SeqCst);
}

struct SensitiveBytes(Vec<u8>);

impl SensitiveBytes {
    fn with_capacity(capacity: usize) -> Self {
        Self(Vec::with_capacity(capacity))
    }

    fn extend_from_slice(&mut self, bytes: &[u8]) {
        self.0.extend_from_slice(bytes);
    }
}

impl Deref for SensitiveBytes {
    type Target = [u8];

    fn deref(&self) -> &Self::Target {
        &self.0
    }
}

impl DerefMut for SensitiveBytes {
    fn deref_mut(&mut self) -> &mut Self::Target {
        &mut self.0
    }
}

impl Drop for SensitiveBytes {
    fn drop(&mut self) {
        zeroize_bytes(&mut self.0);
    }
}

fn read_request(stream: &mut TcpStream) -> Result<HttpRequest, String> {
    let deadline = Instant::now() + REQUEST_TIMEOUT;
    let mut bytes = SensitiveBytes::with_capacity(2048);
    let mut chunk = SensitiveBytes(vec![0_u8; 2048]);
    let (header_end, content_length) = loop {
        set_request_read_timeout(stream, deadline)?;
        let count = stream
            .read(&mut chunk)
            .map_err(|_| "The local sign-in request was interrupted.".to_string())?;
        if count == 0 {
            return Err("The local sign-in request was empty.".into());
        }
        bytes.extend_from_slice(&chunk[..count]);
        zeroize_bytes(&mut chunk);
        if bytes.len() > MAX_REQUEST_BYTES {
            return Err("The local sign-in request was too large.".into());
        }
        if let Some(index) = bytes.windows(4).position(|window| window == b"\r\n\r\n") {
            let header_end = index + 4;
            if header_end > MAX_HEADER_BYTES {
                return Err("The local sign-in request headers were too large.".into());
            }
            let header_text = std::str::from_utf8(&bytes[..index])
                .map_err(|_| "The local sign-in request headers were invalid.".to_string())?;
            let content_length = header_text
                .lines()
                .skip(1)
                .filter_map(|line| line.split_once(':'))
                .find(|(name, _)| name.trim().eq_ignore_ascii_case("content-length"))
                .map(|(_, value)| value.trim().parse::<usize>())
                .transpose()
                .map_err(|_| "The local sign-in request length was invalid.".to_string())?
                .unwrap_or(0);
            if content_length > MAX_REQUEST_BYTES - header_end {
                return Err("The local sign-in request was too large.".into());
            }
            break (header_end, content_length);
        }
        if bytes.len() > MAX_HEADER_BYTES {
            return Err("The local sign-in request headers were too large.".into());
        }
    };

    while bytes.len() < header_end + content_length {
        set_request_read_timeout(stream, deadline)?;
        let count = stream
            .read(&mut chunk)
            .map_err(|_| "The local sign-in request was interrupted.".to_string())?;
        if count == 0 {
            return Err("The local sign-in request body was incomplete.".into());
        }
        bytes.extend_from_slice(&chunk[..count]);
        zeroize_bytes(&mut chunk);
    }

    let header_text = std::str::from_utf8(&bytes[..header_end - 4])
        .map_err(|_| "The local sign-in request headers were invalid.".to_string())?;
    let mut lines = header_text.lines();
    let mut request_line = lines.next().unwrap_or_default().split_whitespace();
    let method = request_line.next().unwrap_or_default().to_string();
    let path = request_line.next().unwrap_or_default().to_string();
    let headers = lines
        .filter_map(|line| line.split_once(':'))
        .map(|(name, value)| (name.trim().to_ascii_lowercase(), value.trim().to_string()))
        .collect();
    let body = bytes[header_end..header_end + content_length].to_vec();
    Ok(HttpRequest {
        method,
        path,
        headers,
        body,
    })
}

fn set_request_read_timeout(stream: &TcpStream, deadline: Instant) -> Result<(), String> {
    let remaining = deadline.saturating_duration_since(Instant::now());
    if remaining.is_zero() {
        return Err("The local sign-in request timed out.".into());
    }
    stream
        .set_read_timeout(Some(remaining))
        .map_err(|_| "Could not prepare the local sign-in connection.".to_string())
}

fn header<'a>(request: &'a HttpRequest, name: &str) -> Option<&'a str> {
    request
        .headers
        .iter()
        .find(|(key, _)| key == name)
        .map(|(_, value)| value.as_str())
}

struct HttpResponse {
    status: &'static str,
    content_type: &'static str,
    body: String,
}

fn response(
    status: &'static str,
    content_type: &'static str,
    body: impl Into<String>,
) -> HttpResponse {
    HttpResponse {
        status,
        content_type,
        body: body.into(),
    }
}

fn handle_request(
    request: &mut HttpRequest,
    port: u16,
    config: &FirebaseAuthConfig,
    session: &mut LoginState,
    result: &mut Option<Result<LoopbackCredential, String>>,
    grace_deadline: &mut Option<Instant>,
) -> HttpResponse {
    let expected_host = format!("localhost:{port}");
    if header(request, "host") != Some(expected_host.as_str()) {
        return response(
            "400 Bad Request",
            "text/plain; charset=utf-8",
            "Invalid local host.",
        );
    }

    if request.method == "GET" && request.path.starts_with("/login?") {
        if session.callback_consumed {
            return response(
                "409 Conflict",
                "text/plain; charset=utf-8",
                "This sign-in session has already been used.",
            );
        }
        let supplied_state = request
            .path
            .strip_prefix("/login?")
            .and_then(|query| query.strip_prefix("state="));
        if supplied_state != Some(session.expected.as_str()) {
            return response(
                "403 Forbidden",
                "text/plain; charset=utf-8",
                "This sign-in link is invalid or expired. Return to the app and try again.",
            );
        }
        let mut config_json = match serde_json::to_string(config) {
            Ok(value) => value,
            Err(_) => {
                return response(
                    "500 Internal Server Error",
                    "text/plain; charset=utf-8",
                    "Sign-in could not be initialized.",
                )
            }
        };
        config_json = config_json
            .replace('<', "\\u003c")
            .replace('>', "\\u003e")
            .replace('&', "\\u0026");
        return response(
            "200 OK",
            "text/html; charset=utf-8",
            include_str!("login.html").replace("__FIREBASE_CONFIG__", &config_json),
        );
    }

    if request.method != "POST" || request.path != "/callback" {
        return response("404 Not Found", "text/plain; charset=utf-8", "Not found.");
    }
    let expected_origin = format!("http://localhost:{port}");
    if header(request, "origin") != Some(expected_origin.as_str())
        || !header(request, "content-type")
            .is_some_and(|value| value.to_ascii_lowercase().starts_with("application/json"))
    {
        request.body.fill(0);
        return response(
            "403 Forbidden",
            "text/plain; charset=utf-8",
            "Invalid local callback.",
        );
    }

    let payload = serde_json::from_slice::<CallbackPayload>(&request.body);
    zeroize_bytes(&mut request.body);
    let Ok(mut payload) = payload else {
        return response(
            "400 Bad Request",
            "text/plain; charset=utf-8",
            "Invalid sign-in response.",
        );
    };
    if let Err(error) = session.consume_callback(&payload.state) {
        return match error {
            CallbackError::InvalidState => response(
                "403 Forbidden",
                "text/plain; charset=utf-8",
                "This sign-in response is invalid or expired.",
            ),
            CallbackError::Duplicate => response(
                "409 Conflict",
                "text/plain; charset=utf-8",
                "This sign-in response has already been used.",
            ),
        };
    }

    let outcome = if let Some(error) = payload.error.as_deref() {
        Err(match error {
            "cancelled" | "popup-closed-by-user" => {
                "Google sign-in was cancelled. You can try again when you’re ready.".into()
            }
            "account-not-allowed" => {
                "This application is available only to users with a @kiit.ac.in Google account."
                    .into()
            }
            "credential-missing" => {
                "Google sign-in did not return a credential. Please try again.".into()
            }
            _ => "Google sign-in could not finish. Check your connection and try again.".into(),
        })
    } else {
        let mut id_token = payload.id_token.take().unwrap_or_default();
        if id_token.is_empty() {
            zeroize_string(&mut id_token);
            Err("Google sign-in did not return a credential. Please try again.".into())
        } else if id_token.len() > 16_384 {
            zeroize_string(&mut id_token);
            Err("Google returned an invalid sign-in credential. Please try again.".into())
        } else {
            Ok(LoopbackCredential { id_token })
        }
    };
    *result = Some(outcome);
    *grace_deadline = Some(Instant::now() + DUPLICATE_CALLBACK_WINDOW);

    response(
        "200 OK",
        "text/html; charset=utf-8",
        "<!doctype html><html><meta charset=\"utf-8\"><title>Sign-in response received</title><body><p>Sign-in response received. Return to IoT Lab Coding Arena.</p></body></html>",
    )
}

fn write_response(stream: &mut TcpStream, response: HttpResponse) {
    let headers = format!(
        "HTTP/1.1 {}\r\nContent-Type: {}\r\nContent-Length: {}\r\nConnection: close\r\nCache-Control: no-store, max-age=0\r\nPragma: no-cache\r\nReferrer-Policy: no-referrer\r\nX-Content-Type-Options: nosniff\r\nContent-Security-Policy: default-src 'none'; script-src 'unsafe-inline' https://www.gstatic.com https://apis.google.com; connect-src 'self' https://www.gstatic.com https://*.googleapis.com https://*.firebaseio.com https://*.firebaseapp.com https://identitytoolkit.googleapis.com https://securetoken.googleapis.com; frame-src https://*.firebaseapp.com https://*.google.com https://accounts.google.com; style-src 'unsafe-inline'; img-src data:\r\n\r\n",
        response.status,
        response.content_type,
        response.body.len()
    );
    let _ = stream.write_all(headers.as_bytes());
    let _ = stream.write_all(response.body.as_bytes());
    let _ = stream.flush();
}

#[cfg(test)]
mod tests {
    use super::{
        bind_loopback_listener, handle_request, FirebaseAuthConfig, HttpRequest, LoginState,
        LoopbackCredential,
    };
    use std::time::Instant;

    #[test]
    fn callback_state_must_match() {
        let mut session = LoginState {
            expected: "secure-state".into(),
            callback_consumed: false,
        };
        assert!(session.consume_callback("wrong-state").is_err());
        assert!(session.consume_callback("secure-state").is_ok());
    }

    #[test]
    fn callback_state_can_only_be_consumed_once() {
        let mut session = LoginState {
            expected: "secure-state".into(),
            callback_consumed: false,
        };
        assert!(session.consume_callback("secure-state").is_ok());
        assert!(session.consume_callback("secure-state").is_err());
    }

    #[test]
    fn local_auth_listener_binds_only_to_ipv4_loopback() {
        let listener = bind_loopback_listener().unwrap();
        let address = listener.local_addr().unwrap();
        assert!(address.is_ipv4());
        assert_eq!(address.ip().to_string(), "127.0.0.1");
    }

    #[test]
    fn wrong_state_callback_does_not_abort_the_valid_login_session() {
        let port = 43210;
        let mut session = LoginState {
            expected: "expected-state".into(),
            callback_consumed: false,
        };
        let config = FirebaseAuthConfig {
            api_key: "public-api-key".into(),
            auth_domain: "project.firebaseapp.com".into(),
            project_id: "project".into(),
            app_id: "web-app".into(),
        };
        let mut result: Option<Result<LoopbackCredential, String>> = None;
        let mut grace_deadline: Option<Instant> = None;
        let mut request = HttpRequest {
            method: "POST".into(),
            path: "/callback".into(),
            headers: vec![
                ("host".into(), format!("localhost:{port}")),
                ("origin".into(), format!("http://localhost:{port}")),
                ("content-type".into(), "application/json".into()),
            ],
            body: br#"{"state":"wrong-state","error":"cancelled"}"#.to_vec(),
        };
        let response = handle_request(
            &mut request,
            port,
            &config,
            &mut session,
            &mut result,
            &mut grace_deadline,
        );
        assert_eq!(response.status, "403 Forbidden");
        assert!(result.is_none());
        assert!(grace_deadline.is_none());
        assert!(session.consume_callback("expected-state").is_ok());
    }
}
