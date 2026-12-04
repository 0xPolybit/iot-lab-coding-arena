use crate::languages::ProgrammingLanguage;
use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use std::ffi::OsString;
use std::fs;
use std::io::Read;
use std::path::{Path, PathBuf};
use std::process::{Child, Command, Stdio};
use std::sync::atomic::{AtomicBool, AtomicUsize, Ordering};
use std::sync::{Arc, Mutex};
use std::thread::{self, JoinHandle};
use std::time::{Duration, Instant};

const MAX_SOURCE_BYTES: usize = 256 * 1024;
const MAX_INPUT_BYTES: usize = 1024 * 1024;
const MAX_OUTPUT_BYTES: usize = 1024 * 1024;
const COMPILE_TIMEOUT_MS: u64 = 20_000;
const CPP_DETECTION_TIMEOUT_MS: u64 = 10_000;
const DEFAULT_TIMEOUT_MS: u64 = 2_000;
const COMMAND_PROBE_TIMEOUT_MS: u64 = 2_000;
const COMMAND_PROBE_OUTPUT_BYTES: usize = 16 * 1024;
const OUTPUT_READER_DRAIN_TIMEOUT: Duration = Duration::from_millis(500);
const MAX_CONCURRENT_EXECUTIONS: usize = 2;
const MAX_OUTPUT_READER_THREADS: usize = 16;

static ACTIVE_OUTPUT_READER_THREADS: AtomicUsize = AtomicUsize::new(0);

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum ExecutionStatus {
    Success,
    CompileError,
    RuntimeError,
    TimeLimitExceeded,
    OutputLimitExceeded,
    Cancelled,
    CompilerNotFound,
}

impl ExecutionStatus {
    pub fn as_str(self) -> &'static str {
        match self {
            Self::Success => "SUCCESS",
            Self::CompileError => "COMPILE_ERROR",
            Self::RuntimeError => "RUNTIME_ERROR",
            Self::TimeLimitExceeded => "TIME_LIMIT_EXCEEDED",
            Self::OutputLimitExceeded => "OUTPUT_LIMIT_EXCEEDED",
            Self::Cancelled => "CANCELLED",
            Self::CompilerNotFound => "COMPILER_NOT_FOUND",
        }
    }
}

#[derive(Debug)]
pub struct ProcessResult {
    pub status: ExecutionStatus,
    pub exit_code: Option<i32>,
    pub stdout: String,
    pub stderr: String,
    pub runtime_ms: u64,
    pub message: Option<String>,
}

#[derive(Debug)]
pub struct CompileFailure {
    pub status: ExecutionStatus,
    pub stdout: String,
    pub stderr: String,
    pub message: Option<String>,
}

impl CompileFailure {
    pub fn output(&self) -> String {
        combine_output(&self.stdout, &self.stderr)
    }
}

#[derive(Debug, Clone)]
pub struct CommandSpec {
    program: String,
    arguments: Vec<OsString>,
}

impl CommandSpec {
    pub fn new(program: impl Into<String>, arguments: impl IntoIterator<Item = OsString>) -> Self {
        Self {
            program: program.into(),
            arguments: arguments.into_iter().collect(),
        }
    }

    pub fn strings(
        program: impl Into<String>,
        arguments: impl IntoIterator<Item = String>,
    ) -> Self {
        Self::new(program, arguments.into_iter().map(OsString::from))
    }
}

/// An adapter owns all executable names and argument construction for one language.
/// Frontend input is only ever written as a source file; it never becomes an argument string.
pub trait LanguageAdapter: Send + Sync {
    fn id(&self) -> ProgrammingLanguage;
    fn name(&self) -> &'static str;
    fn extension(&self) -> &'static str;
    fn source_stem(&self) -> &'static str {
        "solution"
    }
    fn detect(&self) -> Option<&'static str>;
    fn version(&self, executable: &str) -> Option<String>;
    fn compile(&self, executable: &str, source: &Path, workspace: &Path) -> Option<CommandSpec>;
    fn execute(&self, executable: &str, source: &Path, workspace: &Path) -> CommandSpec;
}

struct RustAdapter;
struct CppAdapter;
struct PythonAdapter;
struct JavaAdapter;
struct JavaScriptAdapter;

impl LanguageAdapter for RustAdapter {
    fn id(&self) -> ProgrammingLanguage {
        ProgrammingLanguage::Rust
    }
    fn name(&self) -> &'static str {
        "Rust"
    }
    fn extension(&self) -> &'static str {
        "rs"
    }
    fn detect(&self) -> Option<&'static str> {
        command_available("rustc").then_some("rustc")
    }
    fn version(&self, executable: &str) -> Option<String> {
        command_version(executable, &["--version"])
    }
    fn compile(&self, _executable: &str, source: &Path, workspace: &Path) -> Option<CommandSpec> {
        Some(CommandSpec::strings(
            "rustc",
            [
                "--edition=2021".into(),
                path_arg(source),
                "-o".into(),
                path_arg(&binary_path(workspace)),
            ],
        ))
    }
    fn execute(&self, _executable: &str, _source: &Path, workspace: &Path) -> CommandSpec {
        CommandSpec::new(path_arg(&binary_path(workspace)), [])
    }
}

impl LanguageAdapter for CppAdapter {
    fn id(&self) -> ProgrammingLanguage {
        ProgrammingLanguage::Cpp
    }
    fn name(&self) -> &'static str {
        "C++"
    }
    fn extension(&self) -> &'static str {
        "cpp"
    }
    fn detect(&self) -> Option<&'static str> {
        ["g++", "clang++"]
            .into_iter()
            .find(|executable| command_available(executable) && cpp_toolchain_works(executable))
    }
    fn version(&self, executable: &str) -> Option<String> {
        command_version(executable, &["--version"])
    }
    fn compile(&self, executable: &str, source: &Path, workspace: &Path) -> Option<CommandSpec> {
        Some(CommandSpec::strings(
            executable,
            [
                "-std=c++20".into(),
                "-O2".into(),
                path_arg(source),
                "-o".into(),
                path_arg(&binary_path(workspace)),
            ],
        ))
    }
    fn execute(&self, _executable: &str, _source: &Path, workspace: &Path) -> CommandSpec {
        CommandSpec::new(path_arg(&binary_path(workspace)), [])
    }
}

impl LanguageAdapter for PythonAdapter {
    fn id(&self) -> ProgrammingLanguage {
        ProgrammingLanguage::Python
    }
    fn name(&self) -> &'static str {
        "Python 3"
    }
    fn extension(&self) -> &'static str {
        "py"
    }
    fn detect(&self) -> Option<&'static str> {
        ["python", "python3"].into_iter().find(|executable| {
            command_version(executable, &["--version"])
                .is_some_and(|version| version.starts_with("Python 3."))
        })
    }
    fn version(&self, executable: &str) -> Option<String> {
        command_version(executable, &["--version"])
    }
    fn compile(&self, _executable: &str, _source: &Path, _workspace: &Path) -> Option<CommandSpec> {
        None
    }
    fn execute(&self, executable: &str, source: &Path, _workspace: &Path) -> CommandSpec {
        CommandSpec::strings(executable, [path_arg(source)])
    }
}

impl LanguageAdapter for JavaAdapter {
    fn id(&self) -> ProgrammingLanguage {
        ProgrammingLanguage::Java
    }
    fn name(&self) -> &'static str {
        "Java"
    }
    fn extension(&self) -> &'static str {
        "java"
    }
    fn source_stem(&self) -> &'static str {
        "Main"
    }
    fn detect(&self) -> Option<&'static str> {
        (command_available("javac") && command_available("java")).then_some("javac")
    }
    fn version(&self, executable: &str) -> Option<String> {
        command_version(executable, &["-version"])
    }
    fn compile(&self, _executable: &str, source: &Path, _workspace: &Path) -> Option<CommandSpec> {
        Some(CommandSpec::strings(
            "javac",
            ["-encoding".into(), "UTF-8".into(), path_arg(source)],
        ))
    }
    fn execute(&self, _executable: &str, _source: &Path, workspace: &Path) -> CommandSpec {
        CommandSpec::strings("java", ["-cp".into(), path_arg(workspace), "Main".into()])
    }
}

impl LanguageAdapter for JavaScriptAdapter {
    fn id(&self) -> ProgrammingLanguage {
        ProgrammingLanguage::JavaScript
    }
    fn name(&self) -> &'static str {
        "JavaScript (Node.js)"
    }
    fn extension(&self) -> &'static str {
        "js"
    }
    fn detect(&self) -> Option<&'static str> {
        command_available("node").then_some("node")
    }
    fn version(&self, executable: &str) -> Option<String> {
        command_version(executable, &["--version"])
    }
    fn compile(&self, _executable: &str, _source: &Path, _workspace: &Path) -> Option<CommandSpec> {
        None
    }
    fn execute(&self, executable: &str, source: &Path, _workspace: &Path) -> CommandSpec {
        CommandSpec::strings(executable, [path_arg(source)])
    }
}

static RUST_ADAPTER: RustAdapter = RustAdapter;
static CPP_ADAPTER: CppAdapter = CppAdapter;
static PYTHON_ADAPTER: PythonAdapter = PythonAdapter;
static JAVA_ADAPTER: JavaAdapter = JavaAdapter;
static JAVASCRIPT_ADAPTER: JavaScriptAdapter = JavaScriptAdapter;

fn adapter(language: ProgrammingLanguage) -> &'static dyn LanguageAdapter {
    match language {
        ProgrammingLanguage::Rust => &RUST_ADAPTER,
        ProgrammingLanguage::Cpp => &CPP_ADAPTER,
        ProgrammingLanguage::Python => &PYTHON_ADAPTER,
        ProgrammingLanguage::Java => &JAVA_ADAPTER,
        ProgrammingLanguage::JavaScript => &JAVASCRIPT_ADAPTER,
    }
}

#[cfg(test)]
pub fn language_available(language: ProgrammingLanguage) -> bool {
    adapter(language).detect().is_some()
}

fn adapters() -> [&'static dyn LanguageAdapter; 5] {
    [
        &RUST_ADAPTER,
        &CPP_ADAPTER,
        &PYTHON_ADAPTER,
        &JAVA_ADAPTER,
        &JAVASCRIPT_ADAPTER,
    ]
}

#[derive(Debug)]
pub struct CompiledProgram {
    command: CommandSpec,
    compile_output: String,
}

impl CompiledProgram {
    pub fn compile_output(&self) -> &str {
        &self.compile_output
    }

    pub(crate) fn compile_cancellable(
        language: ProgrammingLanguage,
        source_code: &str,
        workspace: &Path,
        cancellation: Option<&AtomicBool>,
    ) -> Result<Self, CompileFailure> {
        let language_adapter = adapter(language);
        let executable = language_adapter.detect().ok_or_else(|| CompileFailure {
            status: ExecutionStatus::CompilerNotFound,
            stdout: String::new(),
            stderr: String::new(),
            message: Some(format!(
                "{} was not found on PATH. Install it and restart the application.",
                language_adapter.name()
            )),
        })?;
        let source = workspace.join(format!(
            "{}.{}",
            language_adapter.source_stem(),
            language_adapter.extension()
        ));
        fs::write(&source, source_code).map_err(|error| CompileFailure {
            status: ExecutionStatus::CompileError,
            stdout: String::new(),
            stderr: String::new(),
            message: Some(format!("Could not write the source file: {error}")),
        })?;

        let compile_output =
            if let Some(spec) = language_adapter.compile(executable, &source, workspace) {
                let result = run_command(
                    &spec,
                    None,
                    workspace,
                    COMPILE_TIMEOUT_MS,
                    MAX_OUTPUT_BYTES,
                    cancellation,
                );
                if result.status != ExecutionStatus::Success {
                    return Err(CompileFailure {
                        status: if result.status == ExecutionStatus::RuntimeError {
                            ExecutionStatus::CompileError
                        } else {
                            result.status
                        },
                        stdout: result.stdout,
                        stderr: result.stderr,
                        message: result.message,
                    });
                }
                combine_output(&result.stdout, &result.stderr)
            } else {
                String::new()
            };

        Ok(Self {
            command: language_adapter.execute(executable, &source, workspace),
            compile_output,
        })
    }
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct RunRequest {
    pub run_id: String,
    pub language: ProgrammingLanguage,
    pub source_code: String,
    pub stdin: String,
    pub timeout_ms: Option<u64>,
    pub output_limit_bytes: Option<usize>,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct RunResponse {
    pub status: String,
    pub success: bool,
    pub exit_code: Option<i32>,
    pub stdout: String,
    pub stderr: String,
    pub compile_output: String,
    pub runtime_ms: u64,
    pub message: Option<String>,
}

pub struct TemporaryWorkspace {
    path: PathBuf,
}

impl TemporaryWorkspace {
    pub fn new() -> Result<Self, String> {
        let root = std::env::temp_dir().join("iot-lab-coding-arena");
        Self::create_under(&root)
    }

    fn create_under(root: &Path) -> Result<Self, String> {
        fs::create_dir_all(root)
            .map_err(|error| format!("Could not create a temporary runner directory: {error}"))?;
        for _ in 0..8 {
            let mut random = [0_u8; 16];
            getrandom::fill(&mut random)
                .map_err(|error| format!("Could not generate a unique run workspace: {error}"))?;
            let suffix = random
                .iter()
                .map(|byte| format!("{byte:02x}"))
                .collect::<String>();
            let path = root.join(format!("run-{suffix}"));
            match create_private_directory(&path) {
                Ok(()) => return Ok(Self { path }),
                Err(error) if error.kind() == std::io::ErrorKind::AlreadyExists => continue,
                Err(error) => return Err(format!("Could not create a run workspace: {error}")),
            }
        }
        Err("Could not create a unique run workspace after several attempts.".into())
    }

    pub fn path(&self) -> &Path {
        &self.path
    }
}

#[cfg(unix)]
fn create_private_directory(path: &Path) -> std::io::Result<()> {
    use std::os::unix::fs::DirBuilderExt;

    let mut builder = fs::DirBuilder::new();
    builder.mode(0o700).create(path)
}

#[cfg(not(unix))]
fn create_private_directory(path: &Path) -> std::io::Result<()> {
    fs::create_dir(path)
}

impl Drop for TemporaryWorkspace {
    fn drop(&mut self) {
        let _ = fs::remove_dir_all(&self.path);
    }
}

#[derive(Default)]
pub struct RunManager {
    active: Mutex<HashMap<String, Arc<AtomicBool>>>,
}

impl RunManager {
    pub fn run(&self, request: RunRequest) -> Result<RunResponse, String> {
        validate_run_id(&request.run_id)?;
        let run_id = request.run_id.clone();
        let cancellation = Arc::new(AtomicBool::new(false));
        let _lease = self.register(&run_id, Arc::clone(&cancellation))?;
        run_code_cancellable(request, Some(&cancellation))
    }

    pub fn cancel(&self, run_id: &str) -> bool {
        self.active
            .lock()
            .ok()
            .and_then(|active| active.get(run_id).cloned())
            .map(|cancellation| {
                cancellation.store(true, Ordering::Release);
                true
            })
            .unwrap_or(false)
    }

    #[cfg(test)]
    pub fn with_execution_slot<T>(&self, operation: impl FnOnce() -> T) -> Result<T, String> {
        let mut random = [0_u8; 16];
        getrandom::fill(&mut random)
            .map_err(|_| "Could not reserve a local execution slot.".to_string())?;
        let run_id = format!(
            "judge-{}",
            random
                .iter()
                .map(|byte| format!("{byte:02x}"))
                .collect::<String>()
        );
        let cancellation = Arc::new(AtomicBool::new(false));
        let _lease = self.register(&run_id, cancellation)?;
        Ok(operation())
    }

    pub fn with_cancellation<T>(
        &self,
        run_id: &str,
        operation: impl FnOnce(&AtomicBool) -> T,
    ) -> Result<T, String> {
        validate_run_id(run_id)?;
        let cancellation = Arc::new(AtomicBool::new(false));
        let _lease = self.register(run_id, Arc::clone(&cancellation))?;
        Ok(operation(&cancellation))
    }

    fn register<'a>(
        &'a self,
        run_id: &str,
        cancellation: Arc<AtomicBool>,
    ) -> Result<RunLease<'a>, String> {
        let mut active = self
            .active
            .lock()
            .map_err(|_| "The local run manager is unavailable.".to_string())?;
        if active.contains_key(run_id) {
            return Err("A run with this ID is already active.".into());
        }
        if active.len() >= MAX_CONCURRENT_EXECUTIONS {
            return Err("Two local executions are already active. Wait for one to finish.".into());
        }
        active.insert(run_id.to_string(), cancellation);
        Ok(RunLease {
            active: &self.active,
            run_id: run_id.to_string(),
        })
    }
}

struct RunLease<'a> {
    active: &'a Mutex<HashMap<String, Arc<AtomicBool>>>,
    run_id: String,
}

impl Drop for RunLease<'_> {
    fn drop(&mut self) {
        if let Ok(mut active) = self.active.lock() {
            active.remove(&self.run_id);
        }
    }
}

fn validate_run_id(run_id: &str) -> Result<(), String> {
    if run_id.is_empty()
        || run_id.len() > 80
        || !run_id
            .bytes()
            .all(|byte| byte.is_ascii_alphanumeric() || byte == b'-')
    {
        return Err("The run ID is invalid.".into());
    }
    Ok(())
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

fn run_code_cancellable(
    request: RunRequest,
    cancellation: Option<&AtomicBool>,
) -> Result<RunResponse, String> {
    validate_source_and_input(&request.source_code, &request.stdin)?;
    let timeout_ms = request
        .timeout_ms
        .unwrap_or(DEFAULT_TIMEOUT_MS)
        .clamp(100, 10_000);
    let workspace = TemporaryWorkspace::new()?;
    let program = match CompiledProgram::compile_cancellable(
        request.language,
        &request.source_code,
        workspace.path(),
        cancellation,
    ) {
        Ok(program) => program,
        Err(error) => {
            return Ok(RunResponse {
                status: error.status.as_str().into(),
                success: false,
                exit_code: None,
                stdout: String::new(),
                stderr: String::new(),
                compile_output: error.output(),
                runtime_ms: 0,
                message: error.message,
            });
        }
    };

    let result = run_program_cancellable(
        &program,
        &request.stdin,
        workspace.path(),
        timeout_ms,
        request
            .output_limit_bytes
            .unwrap_or(MAX_OUTPUT_BYTES)
            .clamp(1, MAX_OUTPUT_BYTES),
        cancellation,
    );
    Ok(RunResponse {
        status: result.status.as_str().into(),
        success: result.status == ExecutionStatus::Success,
        exit_code: result.exit_code,
        stdout: result.stdout,
        stderr: result.stderr,
        compile_output: program.compile_output,
        runtime_ms: result.runtime_ms,
        message: result.message,
    })
}

#[cfg(test)]
pub fn run_program_with_limits(
    program: &CompiledProgram,
    input: &str,
    workspace: &Path,
    timeout_ms: u64,
    output_limit_bytes: usize,
) -> ProcessResult {
    run_program_cancellable(
        program,
        input,
        workspace,
        timeout_ms,
        output_limit_bytes.min(MAX_OUTPUT_BYTES),
        None,
    )
}

pub(crate) fn run_program_cancellable(
    program: &CompiledProgram,
    input: &str,
    workspace: &Path,
    timeout_ms: u64,
    output_limit_bytes: usize,
    cancellation: Option<&AtomicBool>,
) -> ProcessResult {
    let input_path = workspace.join("stdin.txt");
    if let Err(error) = fs::write(&input_path, input) {
        return failed_process(format!("Could not prepare program input: {error}"));
    }
    run_command(
        &program.command,
        Some(&input_path),
        workspace,
        timeout_ms,
        output_limit_bytes,
        cancellation,
    )
}

struct OutputCapture {
    max_bytes: usize,
    total_bytes: AtomicUsize,
    exceeded: AtomicBool,
}

fn capture_pipe<R: Read + Send + 'static>(
    mut reader: R,
    capture: Arc<OutputCapture>,
    permit: OutputReaderPermit<'static>,
) -> JoinHandle<Vec<u8>> {
    thread::spawn(move || {
        let _permit = permit;
        let mut output = Vec::new();
        let mut buffer = [0_u8; 8192];
        while let Ok(read) = reader.read(&mut buffer) {
            if read == 0 {
                break;
            }
            let reserved = capture
                .total_bytes
                .try_update(Ordering::Relaxed, Ordering::Relaxed, |current| {
                    Some(current.saturating_add(read).min(capture.max_bytes))
                })
                .unwrap_or(capture.max_bytes);
            let accepted = capture.max_bytes.saturating_sub(reserved).min(read);
            output.extend_from_slice(&buffer[..accepted]);
            if accepted < read {
                capture.exceeded.store(true, Ordering::Release);
                break;
            }
        }
        output
    })
}

fn run_command(
    spec: &CommandSpec,
    stdin_path: Option<&Path>,
    workspace: &Path,
    timeout_ms: u64,
    max_output_bytes: usize,
    cancellation: Option<&AtomicBool>,
) -> ProcessResult {
    let max_output_bytes = max_output_bytes.min(MAX_OUTPUT_BYTES);
    let stdin = match stdin_path {
        Some(path) => match fs::File::open(path) {
            Ok(file) => Stdio::from(file),
            Err(error) => return failed_process(format!("Could not read program input: {error}")),
        },
        None => Stdio::null(),
    };
    let mut command = Command::new(&spec.program);
    command
        .args(&spec.arguments)
        .current_dir(workspace)
        .env("TMPDIR", workspace)
        .env("TMP", workspace)
        .env("TEMP", workspace)
        .stdin(stdin)
        .stdout(Stdio::piped())
        .stderr(Stdio::piped());
    configure_process_group(&mut command);

    let Some(mut reader_permits) = reserve_output_readers(&ACTIVE_OUTPUT_READER_THREADS, 2) else {
        return failed_process(
            "Local output reader capacity is exhausted. Close escaped local processes and try again."
                .into(),
        );
    };
    let started = Instant::now();
    let mut child = match command.spawn() {
        Ok(child) => child,
        Err(error) => {
            return ProcessResult {
                status: ExecutionStatus::CompilerNotFound,
                exit_code: None,
                stdout: String::new(),
                stderr: String::new(),
                runtime_ms: 0,
                message: Some(format!("Could not start {}: {error}", spec.program)),
            };
        }
    };

    let capture = Arc::new(OutputCapture {
        max_bytes: max_output_bytes,
        total_bytes: AtomicUsize::new(0),
        exceeded: AtomicBool::new(false),
    });
    let stdout_reader = child
        .stdout
        .take()
        .map(|pipe| capture_pipe(pipe, Arc::clone(&capture), reader_permits.pop().unwrap()));
    let stderr_reader = child
        .stderr
        .take()
        .map(|pipe| capture_pipe(pipe, Arc::clone(&capture), reader_permits.pop().unwrap()));
    let process_tree = ProcessTree::attach(&child);
    let (exit_status, status, message) = loop {
        if cancellation.is_some_and(|flag| flag.load(Ordering::Acquire)) {
            terminate_process_tree(&mut child, &process_tree);
            break (
                None,
                ExecutionStatus::Cancelled,
                Some("Run cancelled.".into()),
            );
        }
        if capture.exceeded.load(Ordering::Acquire) {
            terminate_process_tree(&mut child, &process_tree);
            break (
                None,
                ExecutionStatus::OutputLimitExceeded,
                Some(format!(
                    "Program output exceeded the {max_output_bytes} byte limit and was stopped."
                )),
            );
        }
        if started.elapsed() >= Duration::from_millis(timeout_ms) {
            terminate_process_tree(&mut child, &process_tree);
            break (
                None,
                ExecutionStatus::TimeLimitExceeded,
                Some(format!("Process exceeded the {timeout_ms} ms time limit.")),
            );
        }

        match child.try_wait() {
            Ok(Some(status)) => {
                let execution_status = if status.success() {
                    ExecutionStatus::Success
                } else {
                    ExecutionStatus::RuntimeError
                };
                break (Some(status), execution_status, None);
            }
            Ok(None) => thread::sleep(Duration::from_millis(10)),
            Err(error) => {
                terminate_process_tree(&mut child, &process_tree);
                break (
                    None,
                    ExecutionStatus::RuntimeError,
                    Some(format!("Could not monitor the process: {error}")),
                );
            }
        }
    };

    // Stop any process a submission left behind before waiting for its inherited pipe handles.
    process_tree.terminate();
    let stdout = join_output(stdout_reader);
    let stderr = join_output(stderr_reader);
    let (status, message, exit_code) = finalize_output_status(
        status,
        message,
        exit_status.and_then(|value| value.code()),
        capture.exceeded.load(Ordering::Acquire),
        max_output_bytes,
    );
    ProcessResult {
        status,
        exit_code,
        stdout,
        stderr,
        runtime_ms: started.elapsed().as_millis().min(u64::MAX as u128) as u64,
        message,
    }
}

fn finalize_output_status(
    status: ExecutionStatus,
    message: Option<String>,
    exit_code: Option<i32>,
    output_exceeded: bool,
    max_output_bytes: usize,
) -> (ExecutionStatus, Option<String>, Option<i32>) {
    if output_exceeded
        && matches!(
            status,
            ExecutionStatus::Success | ExecutionStatus::RuntimeError
        )
    {
        (
            ExecutionStatus::OutputLimitExceeded,
            Some(format!(
                "Program output exceeded the {max_output_bytes} byte limit and was stopped."
            )),
            None,
        )
    } else {
        (status, message, exit_code)
    }
}

fn join_output(reader: Option<JoinHandle<Vec<u8>>>) -> String {
    let Some(reader) = reader else {
        return String::new();
    };
    let deadline = Instant::now() + OUTPUT_READER_DRAIN_TIMEOUT;
    while !reader.is_finished() && Instant::now() < deadline {
        thread::sleep(Duration::from_millis(5));
    }
    if reader.is_finished() {
        reader
            .join()
            .ok()
            .map(|output| String::from_utf8_lossy(&output).into_owned())
            .unwrap_or_default()
    } else {
        // A deliberately detached descendant may still hold the inherited pipe open.
        // Detach this bounded reader rather than allowing the application to hang forever.
        String::new()
    }
}

fn terminate_process_tree(child: &mut Child, process_tree: &ProcessTree) {
    process_tree.terminate();
    let _ = child.kill();
    let _ = child.wait();
}

#[cfg(unix)]
fn configure_process_group(command: &mut Command) {
    use std::os::unix::process::CommandExt;
    command.process_group(0);
}

#[cfg(windows)]
fn configure_process_group(command: &mut Command) {
    use std::os::windows::process::CommandExt;
    command.creation_flags(0x0800_0200);
}

#[cfg(not(any(unix, windows)))]
fn configure_process_group(_command: &mut Command) {}

struct ProcessTree {
    pid: u32,
    #[cfg(windows)]
    job: Option<WindowsJob>,
}

impl ProcessTree {
    fn attach(child: &Child) -> Self {
        Self {
            pid: child.id(),
            #[cfg(windows)]
            job: WindowsJob::assign(child),
        }
    }

    fn terminate(&self) {
        #[cfg(unix)]
        terminate_process_group(self.pid);
        #[cfg(windows)]
        if let Some(job) = &self.job {
            job.terminate();
        } else {
            terminate_process_tree_windows(self.pid);
        }
        #[cfg(not(any(unix, windows)))]
        let _ = self.pid;
    }
}

#[cfg(unix)]
fn terminate_process_group(pid: u32) {
    // Each process starts in its own process group so timeouts/cancel also reach its children.
    // SAFETY: kill receives a negative process group ID and a constant signal number.
    unsafe {
        libc::kill(-(pid as i32), libc::SIGKILL);
    }
}

#[cfg(windows)]
fn terminate_process_tree_windows(pid: u32) {
    let mut command = Command::new("taskkill.exe");
    command
        .args(["/PID", &pid.to_string(), "/T", "/F"])
        .stdout(Stdio::null())
        .stderr(Stdio::null());
    silence_console(&mut command);
    let _ = command.status();
}

#[cfg(not(any(unix, windows)))]
fn terminate_process_group(_pid: u32) {}

#[cfg(windows)]
struct WindowsJob(*mut std::ffi::c_void);

#[cfg(windows)]
impl WindowsJob {
    fn assign(child: &Child) -> Option<Self> {
        // SAFETY: null attributes/name request an unnamed job object with default security.
        let job = unsafe { CreateJobObjectW(std::ptr::null(), std::ptr::null()) };
        if job.is_null() {
            return None;
        }

        let mut limits = JobObjectExtendedLimitInformation::default();
        limits.basic_limit_information.limit_flags = JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE;
        // SAFETY: `limits` has the exact C ABI layout expected for information class 9.
        let configured = unsafe {
            SetInformationJobObject(
                job,
                JOB_OBJECT_EXTENDED_LIMIT_INFORMATION_CLASS,
                &mut limits as *mut _ as *mut std::ffi::c_void,
                std::mem::size_of::<JobObjectExtendedLimitInformation>() as u32,
            )
        } != 0;
        // AssignProcessToJobObject requires PROCESS_SET_QUOTA and PROCESS_TERMINATE access.
        // SAFETY: child.id() is the live process started above; OpenProcess returns an owned handle.
        let process = configured.then(|| unsafe { OpenProcess(0x0101, 0, child.id()) });
        let assigned = process.is_some_and(|process| {
            if process.is_null() {
                return false;
            }
            // SAFETY: both handles stay valid for this call.
            let assigned = unsafe { AssignProcessToJobObject(job, process) } != 0;
            // SAFETY: process is the owned handle returned by OpenProcess.
            unsafe {
                CloseHandle(process);
            }
            assigned
        });
        if assigned {
            Some(Self(job))
        } else {
            // SAFETY: `job` is a valid handle returned by CreateJobObjectW.
            unsafe {
                CloseHandle(job);
            }
            None
        }
    }

    fn terminate(&self) {
        // SAFETY: this handle is owned by self and remains open for the call.
        unsafe {
            TerminateJobObject(self.0, 1);
        }
    }
}

#[cfg(windows)]
impl Drop for WindowsJob {
    fn drop(&mut self) {
        // SAFETY: this object owns the job handle and closes it exactly once.
        unsafe {
            CloseHandle(self.0);
        }
    }
}

#[cfg(windows)]
const JOB_OBJECT_EXTENDED_LIMIT_INFORMATION_CLASS: u32 = 9;
#[cfg(windows)]
const JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE: u32 = 0x2000;

#[cfg(windows)]
#[repr(C)]
#[derive(Default)]
struct JobObjectBasicLimitInformation {
    per_process_user_time_limit: i64,
    per_job_user_time_limit: i64,
    limit_flags: u32,
    minimum_working_set_size: usize,
    maximum_working_set_size: usize,
    active_process_limit: u32,
    affinity: usize,
    priority_class: u32,
    scheduling_class: u32,
}

#[cfg(windows)]
#[repr(C)]
#[derive(Default)]
struct IoCounters {
    read_operation_count: u64,
    write_operation_count: u64,
    other_operation_count: u64,
    read_transfer_count: u64,
    write_transfer_count: u64,
    other_transfer_count: u64,
}

#[cfg(windows)]
#[repr(C)]
#[derive(Default)]
struct JobObjectExtendedLimitInformation {
    basic_limit_information: JobObjectBasicLimitInformation,
    io_info: IoCounters,
    process_memory_limit: usize,
    job_memory_limit: usize,
    peak_process_memory_used: usize,
    peak_job_memory_used: usize,
}

#[cfg(windows)]
#[link(name = "kernel32")]
extern "system" {
    fn CreateJobObjectW(
        job_attributes: *const std::ffi::c_void,
        name: *const u16,
    ) -> *mut std::ffi::c_void;
    fn OpenProcess(
        desired_access: u32,
        inherit_handle: i32,
        process_id: u32,
    ) -> *mut std::ffi::c_void;
    fn SetInformationJobObject(
        job: *mut std::ffi::c_void,
        information_class: u32,
        information: *mut std::ffi::c_void,
        information_length: u32,
    ) -> i32;
    fn AssignProcessToJobObject(job: *mut std::ffi::c_void, process: *mut std::ffi::c_void) -> i32;
    fn TerminateJobObject(job: *mut std::ffi::c_void, exit_code: u32) -> i32;
    fn CloseHandle(handle: *mut std::ffi::c_void) -> i32;
}

#[cfg(windows)]
fn silence_console(command: &mut Command) {
    use std::os::windows::process::CommandExt;
    command.creation_flags(0x0800_0000);
}

#[cfg(not(windows))]
fn silence_console(_command: &mut Command) {}

fn failed_process(message: String) -> ProcessResult {
    ProcessResult {
        status: ExecutionStatus::RuntimeError,
        exit_code: None,
        stdout: String::new(),
        stderr: String::new(),
        runtime_ms: 0,
        message: Some(message),
    }
}

fn binary_path(workspace: &Path) -> PathBuf {
    workspace.join(if cfg!(windows) {
        "solution.exe"
    } else {
        "solution"
    })
}

fn path_arg(path: &Path) -> String {
    path.to_string_lossy().into_owned()
}

fn combine_output(stdout: &str, stderr: &str) -> String {
    match (stdout.is_empty(), stderr.is_empty()) {
        (true, true) => String::new(),
        (false, true) => stdout.to_string(),
        (true, false) => stderr.to_string(),
        (false, false) => format!("{stdout}\n{stderr}"),
    }
}

fn command_available(executable: &str) -> bool {
    probe_command(executable, &["--version"]).is_some()
}

fn command_version(executable: &str, arguments: &[&str]) -> Option<String> {
    probe_command(executable, arguments)
}

fn cpp_toolchain_works(executable: &str) -> bool {
    let Ok(workspace) = TemporaryWorkspace::new() else {
        return false;
    };
    let source = workspace.path().join("compiler-probe.cpp");
    if fs::write(
        &source,
        "#include <iostream>\nint main() { std::cout << \"ok\\n\"; return 0; }\n",
    )
    .is_err()
    {
        return false;
    }

    let spec = CommandSpec::strings(
        executable,
        [
            "-std=c++20".into(),
            "-O2".into(),
            path_arg(&source),
            "-o".into(),
            path_arg(&binary_path(workspace.path())),
        ],
    );
    run_command(
        &spec,
        None,
        workspace.path(),
        CPP_DETECTION_TIMEOUT_MS,
        COMMAND_PROBE_OUTPUT_BYTES,
        None,
    )
    .status
        == ExecutionStatus::Success
}

fn probe_command(executable: &str, arguments: &[&str]) -> Option<String> {
    let mut command = Command::new(executable);
    command
        .args(arguments)
        .stdout(Stdio::piped())
        .stderr(Stdio::piped());
    configure_process_group(&mut command);
    silence_console(&mut command);
    let mut reader_permits = reserve_output_readers(&ACTIVE_OUTPUT_READER_THREADS, 2)?;
    let started = Instant::now();
    let mut child = command.spawn().ok()?;
    let capture = Arc::new(OutputCapture {
        max_bytes: COMMAND_PROBE_OUTPUT_BYTES,
        total_bytes: AtomicUsize::new(0),
        exceeded: AtomicBool::new(false),
    });
    let stdout_reader = child
        .stdout
        .take()
        .map(|pipe| capture_pipe(pipe, Arc::clone(&capture), reader_permits.pop().unwrap()));
    let stderr_reader = child
        .stderr
        .take()
        .map(|pipe| capture_pipe(pipe, Arc::clone(&capture), reader_permits.pop().unwrap()));
    let process_tree = ProcessTree::attach(&child);
    let mut exit_status = None;
    loop {
        if capture.exceeded.load(Ordering::Acquire)
            || started.elapsed() >= Duration::from_millis(COMMAND_PROBE_TIMEOUT_MS)
        {
            terminate_process_tree(&mut child, &process_tree);
            break;
        }
        match child.try_wait() {
            Ok(Some(status)) => {
                exit_status = Some(status);
                break;
            }
            Ok(None) => thread::sleep(Duration::from_millis(10)),
            Err(_) => {
                terminate_process_tree(&mut child, &process_tree);
                break;
            }
        }
    }
    process_tree.terminate();
    let stdout = join_output(stdout_reader);
    let stderr = join_output(stderr_reader);
    if !exit_status?.success() || capture.exceeded.load(Ordering::Acquire) {
        return None;
    }
    let output = combine_output(&stdout, &stderr);
    String::from_utf8_lossy(output.as_bytes())
        .lines()
        .next()
        .map(str::trim)
        .filter(|line| !line.is_empty())
        .map(str::to_string)
}

struct OutputReaderPermit<'a> {
    active: &'a AtomicUsize,
}

impl Drop for OutputReaderPermit<'_> {
    fn drop(&mut self) {
        self.active.fetch_sub(1, Ordering::AcqRel);
    }
}

fn reserve_output_readers(
    active: &'static AtomicUsize,
    count: usize,
) -> Option<Vec<OutputReaderPermit<'static>>> {
    reserve_output_readers_from(active, MAX_OUTPUT_READER_THREADS, count)
}

fn reserve_output_readers_from(
    active: &AtomicUsize,
    limit: usize,
    count: usize,
) -> Option<Vec<OutputReaderPermit<'_>>> {
    if count == 0 || count > limit {
        return None;
    }
    let mut current = active.load(Ordering::Acquire);
    loop {
        let next = current.checked_add(count)?;
        if next > limit {
            return None;
        }
        match active.compare_exchange_weak(current, next, Ordering::AcqRel, Ordering::Acquire) {
            Ok(_) => {
                return Some((0..count).map(|_| OutputReaderPermit { active }).collect());
            }
            Err(observed) => current = observed,
        }
    }
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct CompilerStatus {
    pub language: String,
    pub name: String,
    pub extension: String,
    pub available: bool,
    pub command: Option<String>,
    pub version: Option<String>,
    pub diagnostic: Option<String>,
}

pub fn detect_languages() -> Vec<CompilerStatus> {
    adapters()
        .into_iter()
        .map(|language_adapter| {
            let detected = language_adapter.detect();
            CompilerStatus {
                language: language_adapter.id().as_str().into(),
                name: language_adapter.name().into(),
                extension: language_adapter.extension().into(),
                available: detected.is_some(),
                command: detected.map(str::to_string),
                version: detected.and_then(|command| language_adapter.version(command)),
                diagnostic: (language_adapter.id() == ProgrammingLanguage::Cpp
                    && detected.is_none())
                .then(|| {
                    "A compatible C++20 compiler and standard library could not be confirmed. Install g++ or a compatible clang++ toolchain with its C++ headers and library on PATH.".into()
                }),
            }
        })
        .collect()
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct LanguageVersion {
    pub language: String,
    pub name: String,
    pub version: Option<String>,
}

pub fn get_language_versions() -> Vec<LanguageVersion> {
    detect_languages()
        .into_iter()
        .filter(|language| language.available)
        .map(|language| LanguageVersion {
            language: language.language,
            name: language.name,
            version: language.version,
        })
        .collect()
}

#[cfg(test)]
mod tests {
    use super::*;

    fn request(language: ProgrammingLanguage, source_code: &str) -> RunRequest {
        RunRequest {
            run_id: "test-run-1".into(),
            language,
            source_code: source_code.into(),
            stdin: String::new(),
            timeout_ms: Some(3_000),
            output_limit_bytes: None,
        }
    }

    #[test]
    fn workspace_names_are_unique_and_cleanup_on_drop() {
        let first = TemporaryWorkspace::new().unwrap();
        let first_path = first.path().to_path_buf();
        let second = TemporaryWorkspace::new().unwrap();
        assert_ne!(first.path(), second.path());
        drop(first);
        assert!(!first_path.exists());
    }

    #[cfg(unix)]
    #[test]
    fn run_workspace_permissions_are_private_to_the_current_user() {
        use std::os::unix::fs::PermissionsExt;

        let workspace = TemporaryWorkspace::new().unwrap();
        assert_eq!(
            fs::metadata(workspace.path()).unwrap().permissions().mode() & 0o777,
            0o700
        );
    }

    #[test]
    fn run_ids_are_restricted_to_non_path_identifiers() {
        assert!(validate_run_id("a1b2-C3").is_ok());
        assert!(validate_run_id("../solution").is_err());
        assert!(validate_run_id("").is_err());
    }

    #[test]
    fn source_and_input_limits_are_checked() {
        assert!(validate_source_and_input("print(1)", "").is_ok());
        assert!(validate_source_and_input(&"x".repeat(MAX_SOURCE_BYTES + 1), "").is_err());
        assert!(validate_source_and_input("print(1)", &"x".repeat(MAX_INPUT_BYTES + 1)).is_err());
    }

    #[test]
    fn compiler_detection_reports_every_supported_adapter() {
        let languages = detect_languages();
        let ids = languages
            .iter()
            .map(|language| language.language.as_str())
            .collect::<Vec<_>>();
        assert_eq!(ids, ["rust", "cpp", "python", "java", "javascript"]);
        for language in languages.iter().filter(|language| language.available) {
            assert!(language.command.is_some());
            assert!(
                language.version.is_some(),
                "{} version missing",
                language.language
            );
        }
    }

    #[test]
    fn compiler_probes_stop_when_the_executable_hangs_or_floods_output() {
        let Some(python) = PYTHON_ADAPTER.detect() else {
            return;
        };
        let started = Instant::now();
        assert!(probe_command(python, &["-c", "import time; time.sleep(10)"]).is_none());
        assert!(started.elapsed() < Duration::from_secs(5));
        assert!(probe_command(
            python,
            &["-c", "import sys; sys.stdout.write('x' * 1000000)"]
        )
        .is_none());
    }

    #[test]
    fn fast_child_output_overflow_is_reported_after_pipe_drain() {
        let Some(python) = PYTHON_ADAPTER.detect() else {
            return;
        };
        let workspace = TemporaryWorkspace::new().unwrap();
        let command = CommandSpec::strings(
            python,
            [
                "-c".into(),
                "import sys; sys.stdout.write('x' * 1000000); sys.stdout.flush()".into(),
            ],
        );

        let result = run_command(&command, None, workspace.path(), 3_000, 1_024, None);

        assert_eq!(result.status, ExecutionStatus::OutputLimitExceeded);
        assert_eq!(result.exit_code, None);
        assert!(result
            .message
            .as_deref()
            .unwrap()
            .contains("output exceeded"));
        assert!(result.stdout.len() <= 1_024);
    }

    #[test]
    fn overflow_found_after_successful_exit_replaces_success_status() {
        let (status, message, exit_code) =
            finalize_output_status(ExecutionStatus::Success, None, Some(0), true, 1_024);

        assert_eq!(status, ExecutionStatus::OutputLimitExceeded);
        assert_eq!(exit_code, None);
        assert!(message.as_deref().unwrap().contains("output exceeded"));
    }

    #[test]
    fn run_manager_limits_parallel_runner_and_judge_work() {
        use std::sync::mpsc;

        let manager = Arc::new(RunManager::default());
        let (entered_tx, entered_rx) = mpsc::channel();
        let (release_tx, release_rx) = mpsc::channel();
        let release_rx = Arc::new(Mutex::new(release_rx));
        let mut workers = Vec::new();
        for _ in 0..MAX_CONCURRENT_EXECUTIONS {
            let manager = Arc::clone(&manager);
            let entered_tx = entered_tx.clone();
            let release_rx = Arc::clone(&release_rx);
            workers.push(thread::spawn(move || {
                manager.with_execution_slot(|| {
                    entered_tx.send(()).unwrap();
                    release_rx.lock().unwrap().recv().unwrap();
                })
            }));
        }
        for _ in 0..MAX_CONCURRENT_EXECUTIONS {
            entered_rx.recv().unwrap();
        }
        assert!(manager.with_execution_slot(|| ()).is_err());
        for _ in 0..MAX_CONCURRENT_EXECUTIONS {
            release_tx.send(()).unwrap();
        }
        for worker in workers {
            assert!(worker.join().unwrap().is_ok());
        }
        assert!(manager.with_execution_slot(|| ()).is_ok());
    }

    #[test]
    fn output_reader_budget_caps_and_releases_stuck_readers() {
        let active = AtomicUsize::new(0);
        let permits = reserve_output_readers_from(&active, 4, 4).unwrap();
        assert!(reserve_output_readers_from(&active, 4, 1).is_none());
        drop(permits);
        assert_eq!(active.load(Ordering::Acquire), 0);
        assert_eq!(reserve_output_readers_from(&active, 4, 2).unwrap().len(), 2);
    }

    #[test]
    fn all_installed_toolchains_execute_a_program() {
        let cases = [
            (ProgrammingLanguage::Python, "print(input())\n", "python"),
            (
                ProgrammingLanguage::Cpp,
                "#include <iostream>\nint main(){std::cout << \"cpp\\n\";}\n",
                "cpp",
            ),
            (
                ProgrammingLanguage::Rust,
                "fn main(){println!(\"rust\");}\n",
                "rust",
            ),
            (
                ProgrammingLanguage::Java,
                "public class Main { public static void main(String[] args) { System.out.println(\"java\"); } }\n",
                "java",
            ),
            (
                ProgrammingLanguage::JavaScript,
                "console.log('node');\n",
                "node",
            ),
        ];

        for (language, source, expected) in cases {
            if adapter(language).detect().is_none() {
                continue;
            }
            let mut run_request = request(language, source);
            if language == ProgrammingLanguage::Python {
                run_request.stdin = "python\n".into();
            }
            let response = run_code_cancellable(run_request, None).unwrap();
            assert_eq!(
                response.status,
                ExecutionStatus::Success.as_str(),
                "{language:?}: stdout={:?}, stderr={:?}, compile={:?}, exit={:?}, message={:?}",
                response.stdout,
                response.stderr,
                response.compile_output,
                response.exit_code,
                response.message
            );
            assert_eq!(response.stdout.trim(), expected, "{language:?}");
        }
    }

    #[test]
    fn each_installed_cpp_compiler_builds_and_runs_code() {
        for compiler in ["g++", "clang++"] {
            if !command_available(compiler) {
                continue;
            }
            // Keep the Clang probe independent of this host's optional MSVC STL installation.
            let (source_code, expected_output) = if compiler == "clang++" {
                ("int main() { return 0; }\n", "")
            } else {
                (
                    "#include <iostream>\nint main(){std::cout << \"cpp toolchain\\n\";}\n",
                    "cpp toolchain",
                )
            };
            let workspace_root =
                PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("target/cpp-runner-tests");
            let workspace = TemporaryWorkspace::create_under(&workspace_root).unwrap();
            let source = workspace.path().join("solution.cpp");
            let executable = binary_path(workspace.path());
            fs::write(&source, source_code).unwrap();
            let compile = CommandSpec::strings(
                compiler,
                [
                    "-std=c++20".into(),
                    "-O2".into(),
                    path_arg(&source),
                    "-o".into(),
                    path_arg(&executable),
                ],
            );
            let compile_result = run_command(
                &compile,
                None,
                workspace.path(),
                COMPILE_TIMEOUT_MS,
                MAX_OUTPUT_BYTES,
                None,
            );
            assert_eq!(
                compile_result.status,
                ExecutionStatus::Success,
                "{compiler} compilation failed: {}",
                compile_result.stderr
            );

            let program = CompiledProgram {
                command: CommandSpec::new(path_arg(&executable), []),
                compile_output: String::new(),
            };
            let result = run_program_with_limits(&program, "", workspace.path(), 3_000, 16_384);
            assert_eq!(
                result.status,
                ExecutionStatus::Success,
                "{compiler} execution failed: {}",
                result.stderr
            );
            assert_eq!(result.stdout.trim(), expected_output, "{compiler}");
        }
    }

    #[test]
    fn python_nonzero_exit_is_a_runtime_error() {
        if PYTHON_ADAPTER.detect().is_none() {
            return;
        }
        let response = run_code_cancellable(
            request(ProgrammingLanguage::Python, "raise SystemExit(3)\n"),
            None,
        )
        .unwrap();
        assert_eq!(response.status, ExecutionStatus::RuntimeError.as_str());
        assert_eq!(response.exit_code, Some(3));
    }

    #[test]
    fn invalid_utf8_process_output_is_returned_lossily() {
        if PYTHON_ADAPTER.detect().is_none() {
            return;
        }
        let response = run_code_cancellable(
            request(
                ProgrammingLanguage::Python,
                "import os; os.write(1, b'\\xff')\n",
            ),
            None,
        )
        .unwrap();
        assert_eq!(response.status, ExecutionStatus::Success.as_str());
        assert_eq!(response.stdout, "�");
    }

    #[test]
    fn python_output_limit_stops_the_process() {
        if PYTHON_ADAPTER.detect().is_none() {
            return;
        }
        let mut request = request(
            ProgrammingLanguage::Python,
            "while True: print('x' * 8192)\n",
        );
        request.output_limit_bytes = Some(4096);
        let response = run_code_cancellable(request, None).unwrap();
        assert_eq!(
            response.status,
            ExecutionStatus::OutputLimitExceeded.as_str()
        );
        assert!(response.stdout.len() + response.stderr.len() <= 4096);
    }

    #[test]
    fn python_execution_timeout_stops_the_process() {
        if PYTHON_ADAPTER.detect().is_none() {
            return;
        }
        let mut request = request(ProgrammingLanguage::Python, "while True: pass\n");
        request.timeout_ms = Some(100);
        let response = run_code_cancellable(request, None).unwrap();
        assert_eq!(response.status, ExecutionStatus::TimeLimitExceeded.as_str());
    }

    #[test]
    fn cancellation_stops_an_active_process() {
        if PYTHON_ADAPTER.detect().is_none() {
            return;
        }
        let manager = Arc::new(RunManager::default());
        let runner = Arc::clone(&manager);
        let handle = thread::spawn(move || {
            runner
                .run(request(
                    ProgrammingLanguage::Python,
                    "import time\nwhile True: time.sleep(0.02)\n",
                ))
                .unwrap()
        });
        let deadline = Instant::now() + Duration::from_secs(5);
        while Instant::now() < deadline && !manager.cancel("test-run-1") {
            thread::sleep(Duration::from_millis(10));
        }
        let response = handle.join().unwrap();
        assert_eq!(response.status, ExecutionStatus::Cancelled.as_str());
    }

    #[cfg(unix)]
    #[test]
    fn detached_descendant_cannot_hold_runner_response_open_indefinitely() {
        if PYTHON_ADAPTER.detect().is_none() {
            return;
        }
        let started = Instant::now();
        let response = run_code_cancellable(
            request(
                ProgrammingLanguage::Python,
                "import os, time\npid = os.fork()\nif pid == 0:\n os.setsid()\n time.sleep(0.7)\n os._exit(0)\nprint('parent done')\n",
            ),
            None,
        )
        .unwrap();
        assert_eq!(response.status, ExecutionStatus::Success.as_str());
        assert!(started.elapsed() < Duration::from_secs(2));
    }

    #[cfg(windows)]
    #[test]
    fn completed_program_does_not_leave_a_child_holding_output_pipes_open() {
        if PYTHON_ADAPTER.detect().is_none() {
            return;
        }
        let started = Instant::now();
        let response = run_code_cancellable(
            request(
                ProgrammingLanguage::Python,
                "import subprocess, sys\nsubprocess.Popen([sys.executable, '-c', 'import time; time.sleep(5)'])\nprint('parent done')\n",
            ),
            None,
        )
        .unwrap();
        assert_eq!(response.status, ExecutionStatus::Success.as_str());
        assert!(started.elapsed() < Duration::from_secs(3));
    }

    #[test]
    fn compiler_errors_are_structured() {
        if CPP_ADAPTER.detect().is_none() {
            return;
        }
        let response = run_code_cancellable(
            request(ProgrammingLanguage::Cpp, "this is not valid C++"),
            None,
        )
        .unwrap();
        assert_eq!(
            response.status,
            ExecutionStatus::CompileError.as_str(),
            "stdout={:?}, stderr={:?}, compile={:?}, exit={:?}, message={:?}",
            response.stdout,
            response.stderr,
            response.compile_output,
            response.exit_code,
            response.message
        );
        assert!(!response.compile_output.is_empty());
    }
}
