# Security model and review

## Architecture and trust boundaries

This app uses Firebase Authentication and Cloud Firestore client SDKs on the Firebase Spark plan. It has no trusted backend, Cloud Functions, Firebase Admin SDK, custom claims, service accounts, or paid server dependency. Firestore Security Rules are the authorization boundary for cloud data. The React route guards and local judge are convenience features, not security boundaries.

The Tauri IPC surface is limited to `auth_start_google_login`, `detect_languages`, `get_language_versions`, `run_code`, `cancel_run`, and `judge_submission`. The app does not register shell, filesystem, or arbitrary-process plugins. The default Tauri capability grants core APIs only. Native execution chooses fixed language adapters and invokes executable argument arrays without shell interpolation.

## Authentication

The desktop sign-in page runs in the system browser, never in the Tauri WebView. Rust binds an ephemeral listener to `127.0.0.1` only. A 256-bit random state binds the browser page to the active flow; the listener checks the exact localhost `Host`, callback `Origin`, JSON content type, and one-use state. Requests have a 64 KiB cap and a five-second read deadline; the entire flow expires after five minutes. Invalid-state callbacks are rejected without terminating the valid flow, and successful callbacks cannot be replayed.

The browser verifies the Google provider, verified email, and exact `@kiit.ac.in` domain before sending the Google ID token in a POST to the loopback listener. The access token is not sent to the app. Rust returns the ID token once over Tauri IPC; the frontend exchanges it with Firebase Authentication and rechecks the resulting identity. Transient Rust strings and request buffers are overwritten before release, and frontend references are cleared after exchange. JavaScript strings and Firebase SDK internals cannot be reliably zeroized; this is best-effort lifetime reduction, not a memory-forensics guarantee. Credentials are not put in callback URLs or application logs. Firebase's persistent authenticated session is retained by design until sign-out.

## Firestore authorization and integrity

`firestore.rules` requires a signed-in user with a verified email ending exactly in `@kiit.ac.in`. The current role is read from `users/{uid}.role`; users cannot grant themselves a role or change immutable identity/creation fields. Profile edits are owner-scoped and mirror the restricted public profile projection. Profile photo URLs are limited to Google user-content hosts.

Company sheets, problems and judge tests load only from the public GitHub catalog; question statements, starter code, and all sample and judge inputs are public source data. Generated Firestore Rules allow attempts and submissions only for catalog sheet and question IDs and bind each question's maximum points. No sheet, problem or judge test content is read from or written to Firestore.

Role assignments require an existing admin and an atomic user/public-profile update that changes only the role; no audit document is written. The initial administrator is fixed to `24052392@kiit.ac.in`; Rules use `getAfter()` to bind the guest-to-admin change, immutable bootstrap lock, and public profile to one commit. The bootstrap record cannot be changed or deleted. Emulator tests exercise role escalation, cross-user profile changes, closed legacy week/audit paths, bootstrap edits/deletes, and attempt ownership/timestamp invariants.

Attempts have deterministic owner/sheet/question IDs and immutable `uid`, `weekId`, and `questionId`; `weekId` is the stored field name and holds the company sheet ID. New attempts store cumulative `elapsedMs`, written when the question closes or a submission is saved; opening a question does not write an attempt. Code drafts are stored separately at `users/{uid}/drafts/{attemptId}`, with one string per language of at most 60,000 characters and a server `updatedAt`. Only their owner can read or write them; no other student and no administrator can. Leaderboard data remains readable to signed-in KIIT students as before. Firestore Rules require elapsed totals to be nonnegative, bounded, and monotonic. Older attempts with `startedAt` remain readable for migration compatibility. Submissions are append-only and must be atomic with the corresponding attempt transition. Once solved, `solvedAt` cannot be overwritten. Firestore Rules bind a submission’s reported points to `floor(question points × passed tests / total tests)` and only allow the attempt’s best score and its server-time score timestamp to advance atomically with that submission. These checks keep records internally consistent; they cannot prove that a source file ran or that the client-reported test counts or elapsed time are honest.

## Local execution limits

Code runs on the student's computer under that user's operating-system account. The runner accepts at most 256 KiB of source, 1 MiB of run input, and 1 MiB of captured output. Compilation is limited to 20 seconds; a run or individual judge case is limited to at most 10 seconds. A judge request is limited to 50 cases and 4 MiB of combined case input/expected-output data; captured judge output is capped at 1 MiB across the response. At most two runs/judges execute concurrently, and no more than 16 output-reader threads are retained if child processes escape. Compiler probes have a two-second timeout and 16 KiB output cap. Invalid UTF-8 process output is converted lossily rather than panicking.

Each execution uses a random controlled workspace, fixed source filenames, and file-backed stdin. On Unix the run directory is created with mode `0700`; Windows inherits the current user's temporary-directory ACL. The app attempts workspace cleanup on normal completion, timeout, output overflow, and cancellation; a surviving process that retains files can delay that cleanup. Process groups on Unix and Windows Job Objects (with a `taskkill` fallback) terminate ordinary child trees where supported. A program can deliberately escape its process group/session, retain inherited resources, or survive app termination; process-tree cleanup is best-effort. Output-reader waits are bounded so an escaped descendant cannot hang the app indefinitely, and retained reader threads are capped.

This is **not a secure sandbox**. Programs can access the local user's files, network, environment, and permissions; this app does not impose memory limits or isolate the process. A malicious program can consume resources or intentionally evade best-effort child cleanup. Run only code you trust.

## Spark-only judging and competition integrity

There is no trusted cloud judge in this version. Company sheets have no contest start/end time; elapsed coding time is accumulated while a question workspace is open and saved on close or submit. Repository catalog judge data is served from the public GitHub repository; all judge tests come from that catalog. Run checks every sample; Submit checks samples and judge cases in one local pass and awards points in proportion to the reported cases passed. A technically sophisticated user can inspect or alter those tests, modify the app, or forge a submission, elapsed total, and attempt update using the client SDK. Firestore Rules can validate ownership, field shapes, monotonic elapsed totals, timestamps, score arithmetic, and atomic relationships, but cannot verify code execution, active time spent in the workspace, or the truth of the reported test results. Sheet and overall leaderboards sort by reported score and then saved elapsed time; they are not tamper-proof or authoritative.

Treat every judge test as public, and do not use local results for prizes, high-stakes selection, or authoritative ranking. Firestore Rules cannot securely count all admins or prevent every Spark quota-exhaustion attempt by an authenticated client. The UI disables obvious self-demotion, but cannot guarantee that at least one admin remains. These limits require trusted server-side infrastructure, which this project intentionally does not use.

## Review and test commands

The Firestore Emulator suite tests authorization directly through the SDK. In CI, `pnpm test:firebase` runs those rules tests without production credentials. Rust unit tests cover loopback state handling, loopback binding, compiler-probe limits, concurrency, temporary workspace permissions, runner limits, and judging output caps. Run checks from the repository root:

```sh
pnpm test:unit
pnpm test:firebase
pnpm lint
pnpm typecheck
cargo fmt --manifest-path src-tauri/Cargo.toml -- --check
cargo check --manifest-path src-tauri/Cargo.toml
cargo test --manifest-path src-tauri/Cargo.toml
cargo clippy --manifest-path src-tauri/Cargo.toml --all-targets --all-features -- -D warnings
```
