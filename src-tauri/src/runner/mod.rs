use crate::languages::ProgrammingLanguage;
use serde::{Deserialize, Serialize};
use std::fs;
use std::path::{Path, PathBuf};
use std::process::{Child, Command, ExitStatus, Stdio};
use std::sync::atomic::{AtomicU64, Ordering};
use std::thread;
use std::time::{Duration, Instant, SystemTime, UNIX_EPOCH};

const MAX_SOURCE_BYTES: usize = 256 * 1024;
const MAX_INPUT_BYTES: usize = 1024 * 1024;
const MAX_OUTPUT_BYTES: u64 = 1024 * 1024;
const COMPILE_TIMEOUT_MS: u64 = 20_000;
static WORKSPACE_ID: AtomicU64 = AtomicU64::new(0);

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum ExecutionStatus {
    Success,
    CompileError,
    RuntimeError,
    TimeLimitExceeded,
    OutputLimitExceeded,
}

impl ExecutionStatus {
    pub fn as_str(self) -> &'static str {
        match self {
            Self::Success => "success",
            Self::CompileError => "compile_error",
            Self::RuntimeError => "runtime_error",
            Self::TimeLimitExceeded => "time_limit_exceeded",
            Self::OutputLimitExceeded => "output_limit_exceeded",
        }
    }
}

#[derive(Debug)]
pub struct ProcessResult {
    pub status: ExecutionStatus,
    pub exit_code: Option<i32>,
    pub stdout: String,
    pub stderr: String,
    pub duration_ms: u64,
    pub message: Option<String>,
}

#[derive(Debug)]
pub struct CompileFailure {
    pub stdout: String,
    pub stderr: String,
    pub message: Option<String>,
}

#[derive(Debug)]
pub struct CompiledProgram {
    executable: PathBuf,
    arguments: Vec<String>,
}

impl CompiledProgram {
    pub fn compile(
        language: ProgrammingLanguage,
        source_code: &str,
        workspace: &Path,
    ) -> Result<Self, CompileFailure> {
        let source = workspace.join(format!("solution.{}", language.source_extension()));
        fs::write(&source, source_code).map_err(|error| CompileFailure {
            stdout: String::new(),
            stderr: String::new(),
            message: Some(format!("Could not write the source file: {error}")),
        })?;

        if matches!(language, ProgrammingLanguage::Python) {
            let executable = python_command().ok_or_else(|| CompileFailure {
                stdout: String::new(),
                stderr: String::new(),
                message: Some("Python was not found. Install Python 3 and add it to PATH.".into()),
            })?;
            return Ok(Self {
                executable: PathBuf::from(executable),
                arguments: vec![source.to_string_lossy().into_owned()],
            });
        }

        let executable = workspace.join(if cfg!(windows) {
            "solution.exe"
        } else {
            "solution"
        });
        let (compiler, arguments) = match language {
            ProgrammingLanguage::Rust => (
                "rustc",
                vec![
                    "--edition=2021".into(),
                    source.to_string_lossy().into_owned(),
                    "-o".into(),
                    executable.to_string_lossy().into_owned(),
                ],
            ),
            ProgrammingLanguage::Cpp => (
                "g++",
                vec![
                    "-std=c++20".into(),
                    "-O2".into(),
                    source.to_string_lossy().into_owned(),
                    "-o".into(),
                    executable.to_string_lossy().into_owned(),
                ],
            ),
            ProgrammingLanguage::Python => unreachable!(),
        };

        let result = run_command(
            compiler,
            &arguments,
            "",
            workspace,
            COMPILE_TIMEOUT_MS,
            "compile",
        );
        if result.status != ExecutionStatus::Success {
            return Err(CompileFailure {
                stdout: result.stdout,
                stderr: result.stderr,
                message: result.message,
            });
        }

        Ok(Self {
            executable,
            arguments: Vec::new(),
        })
    }
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct RunRequest {
    pub language: ProgrammingLanguage,
    pub source_code: String,
    pub stdin: String,
    pub timeout_ms: Option<u64>,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct RunResponse {
    pub status: String,
    pub success: bool,
    pub exit_code: Option<i32>,
    pub stdout: String,
    pub stderr: String,
    pub duration_ms: u64,
    pub message: Option<String>,
}

pub struct TemporaryWorkspace {
    path: PathBuf,
}

impl TemporaryWorkspace {
    pub fn new() -> Result<Self, String> {
        let root = std::env::temp_dir().join("iot-lab-coding-arena");
        fs::create_dir_all(&root)
            .map_err(|error| format!("Could not create a temporary runner directory: {error}"))?;
        let timestamp = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .unwrap_or_default()
            .as_nanos();
        let id = WORKSPACE_ID.fetch_add(1, Ordering::Relaxed);
        let path = root.join(format!("{}-{timestamp}-{id}", std::process::id()));
        fs::create_dir(&path)
            .map_err(|error| format!("Could not create a run workspace: {error}"))?;
        Ok(Self { path })
    }

    pub fn path(&self) -> &Path {
        &self.path
    }
}

impl Drop for TemporaryWorkspace {
    fn drop(&mut self) {
        let _ = fs::remove_dir_all(&self.path);
    }
}

pub fn validate_source_and_input(source_code: &str, input: &str) -> Result<(), String> {
    if source_code.trim().is_empty() {
        return Err("Add some code before running it.".into());
    }
    if source_code.len() > MAX_SOURCE_BYTES {
        return Err("Source code is larger than 256 KiB.".into());
    }
    if input.len() > MAX_INPUT_BYTES {
        return Err("Program input is larger than 1 MiB.".into());
    }
    Ok(())
}

pub fn run_code(request: RunRequest) -> Result<RunResponse, String> {
    validate_source_and_input(&request.source_code, &request.stdin)?;
    let timeout_ms = request.timeout_ms.unwrap_or(2_000).clamp(100, 10_000);
    let workspace = TemporaryWorkspace::new()?;
    let program =
        match CompiledProgram::compile(request.language, &request.source_code, workspace.path()) {
            Ok(program) => program,
            Err(error) => {
                return Ok(RunResponse {
                    status: ExecutionStatus::CompileError.as_str().into(),
                    success: false,
                    exit_code: None,
                    stdout: error.stdout,
                    stderr: error.stderr,
                    duration_ms: 0,
                    message: error.message,
                });
            }
        };
    let result = run_program(&program, &request.stdin, workspace.path(), timeout_ms);
    Ok(RunResponse {
        status: result.status.as_str().into(),
        success: result.status == ExecutionStatus::Success,
        exit_code: result.exit_code,
        stdout: result.stdout,
        stderr: result.stderr,
        duration_ms: result.duration_ms,
        message: result.message,
    })
}

pub fn run_program(
    program: &CompiledProgram,
    input: &str,
    workspace: &Path,
    timeout_ms: u64,
) -> ProcessResult {
    let unique = WORKSPACE_ID.fetch_add(1, Ordering::Relaxed);
    let input_path = workspace.join(format!("stdin-{unique}.txt"));
    if let Err(error) = fs::write(&input_path, input) {
        return failed_process(format!("Could not prepare program input: {error}"));
    }

    run_command(
        &program.executable.to_string_lossy(),
        &program.arguments,
        &input_path.to_string_lossy(),
        workspace,
        timeout_ms,
        &format!("program-{unique}"),
    )
}

fn read_limited_output(path: &Path) -> String {
    use std::io::Read;
    let Ok(file) = fs::File::open(path) else {
        return String::new();
    };
    let mut bytes = Vec::new();
    let _ = file.take(MAX_OUTPUT_BYTES + 1).read_to_end(&mut bytes);
    if bytes.len() as u64 > MAX_OUTPUT_BYTES {
        bytes.truncate(MAX_OUTPUT_BYTES as usize);
        bytes.extend_from_slice(b"\n[output truncated]");
    }
    String::from_utf8_lossy(&bytes).into_owned()
}

fn run_command(
    executable: &str,
    arguments: &[String],
    stdin_path: &str,
    workspace: &Path,
    timeout_ms: u64,
    output_name: &str,
) -> ProcessResult {
    use std::fs::File;

    let stdout_path = workspace.join(format!("{output_name}-stdout.txt"));
    let stderr_path = workspace.join(format!("{output_name}-stderr.txt"));
    let stdout = match File::create(&stdout_path) {
        Ok(file) => file,
        Err(error) => return failed_process(format!("Could not prepare program output: {error}")),
    };
    let stderr = match File::create(&stderr_path) {
        Ok(file) => file,
        Err(error) => {
            return failed_process(format!("Could not prepare program error output: {error}"))
        }
    };
    let stdin = if stdin_path.is_empty() {
        Stdio::null()
    } else {
        match File::open(stdin_path) {
            Ok(file) => Stdio::from(file),
            Err(error) => return failed_process(format!("Could not read program input: {error}")),
        }
    };

    let mut command = Command::new(executable);
    command
        .args(arguments)
        .current_dir(workspace)
        .stdin(stdin)
        .stdout(Stdio::from(stdout))
        .stderr(Stdio::from(stderr));
    silence_console(&mut command);

    let started = Instant::now();
    let mut child = match command.spawn() {
        Ok(child) => child,
        Err(error) => {
            return ProcessResult {
                status: ExecutionStatus::CompileError,
                exit_code: None,
                stdout: String::new(),
                stderr: String::new(),
                duration_ms: 0,
                message: Some(format!("Could not start {executable}: {error}")),
            };
        }
    };

    let (exit_status, status, message) =
        wait_with_limits(&mut child, &stdout_path, &stderr_path, timeout_ms, started);
    ProcessResult {
        status,
        exit_code: exit_status.and_then(|value| value.code()),
        stdout: read_limited_output(&stdout_path),
        stderr: read_limited_output(&stderr_path),
        duration_ms: started.elapsed().as_millis().min(u64::MAX as u128) as u64,
        message,
    }
}

fn wait_with_limits(
    child: &mut Child,
    stdout_path: &Path,
    stderr_path: &Path,
    timeout_ms: u64,
    started: Instant,
) -> (Option<ExitStatus>, ExecutionStatus, Option<String>) {
    loop {
        let output_size = file_size(stdout_path).saturating_add(file_size(stderr_path));
        if output_size > MAX_OUTPUT_BYTES {
            let _ = child.kill();
            let _ = child.wait();
            return (
                None,
                ExecutionStatus::OutputLimitExceeded,
                Some("Program output exceeded 1 MiB and was stopped.".into()),
            );
        }

        match child.try_wait() {
            Ok(Some(status)) => {
                return if status.success() {
                    (Some(status), ExecutionStatus::Success, None)
                } else {
                    (Some(status), ExecutionStatus::RuntimeError, None)
                };
            }
            Ok(None) if started.elapsed() >= Duration::from_millis(timeout_ms) => {
                let _ = child.kill();
                let _ = child.wait();
                return (
                    None,
                    ExecutionStatus::TimeLimitExceeded,
                    Some(format!("Program exceeded the {timeout_ms} ms time limit.")),
                );
            }
            Ok(None) => thread::sleep(Duration::from_millis(20)),
            Err(error) => {
                let _ = child.kill();
                let _ = child.wait();
                return (
                    None,
                    ExecutionStatus::RuntimeError,
                    Some(format!("Could not monitor the program process: {error}")),
                );
            }
        }
    }
}

fn file_size(path: &Path) -> u64 {
    fs::metadata(path)
        .map(|metadata| metadata.len())
        .unwrap_or(0)
}

fn failed_process(message: String) -> ProcessResult {
    ProcessResult {
        status: ExecutionStatus::RuntimeError,
        exit_code: None,
        stdout: String::new(),
        stderr: String::new(),
        duration_ms: 0,
        message: Some(message),
    }
}

fn python_command() -> Option<&'static str> {
    if command_available("python") {
        Some("python")
    } else if command_available("python3") {
        Some("python3")
    } else {
        None
    }
}

fn command_available(executable: &str) -> bool {
    let mut command = Command::new(executable);
    command
        .arg("--version")
        .stdout(Stdio::null())
        .stderr(Stdio::null());
    silence_console(&mut command);
    command.status().is_ok()
}

#[cfg(windows)]
fn silence_console(command: &mut Command) {
    use std::os::windows::process::CommandExt;
    command.creation_flags(0x08000000);
}

#[cfg(not(windows))]
fn silence_console(_command: &mut Command) {}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct CompilerStatus {
    pub language: String,
    pub available: bool,
    pub command: Option<String>,
}

pub fn detect_compilers() -> Vec<CompilerStatus> {
    let rust_available = command_available("rustc");
    let cpp_available = command_available("g++");
    let python = python_command();
    vec![
        CompilerStatus {
            language: "rust".into(),
            available: rust_available,
            command: rust_available.then(|| "rustc".into()),
        },
        CompilerStatus {
            language: "cpp".into(),
            available: cpp_available,
            command: cpp_available.then(|| "g++".into()),
        },
        CompilerStatus {
            language: "python".into(),
            available: python.is_some(),
            command: python.map(str::to_string),
        },
    ]
}
