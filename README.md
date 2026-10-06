# IoT Lab Coding Arena

A Tauri desktop workspace for weekly competitive-programming challenges from the KIIT IoT Lab. Students sign in with a verified `@kiit.ac.in` Google account, browse current and archived company question sets, and compile, run, and judge sample cases on their own computer.

## Architecture

- **Desktop shell:** Tauri v2, with narrow native Rust commands for language detection/version reporting, local compilation and execution, run cancellation, sample judging, and a temporary localhost authentication bridge.
- **Frontend:** React, TypeScript, Vite, pnpm, Tailwind CSS, React Router, TanStack Query, and Monaco Editor. The default surface is a dark, editor-first Instrument Bench.
- **Authenticated shell:** a persistent collapsible sidebar links to Weekly Questions, Leaderboard, and Settings; Admin appears only for the Firestore `admin` role. The account menu shows the Google profile and sign-out action. Sidebar width and dark/light/system theme preferences stay locally on the device; `Ctrl+B` toggles the sidebar.
- **Weekly Questions:** selects the live company week from Firestore `startsAt`/`endsAt` timestamps, falls forward to the nearest upcoming week or back to the latest completed/archive week, and reads questions and per-user progress only for the selected week. Week summaries load 52 at a time; older archive pages load on demand. Rows deep-link to `/week/:weekId/question/:questionId`, which opens the local editor and problem statement. Guest and member solving access is identical.
- **Identity and data:** Firebase Authentication with Google sign-in and Cloud Firestore. The React Firebase SDK owns the persistent user session and reads and writes Firestore directly under `firestore.rules`; there is no application server.
- **Roles:** `users/{uid}.role` stores `guest`, `member`, or `admin`. A verified student is created as a guest at first sign-in; administrators assign later role changes. Login does not ask users to choose a role, and roles are not custom Auth claims.

The main UI is organized under `src/app`, `src/auth`, `src/components`, `src/features`, `src/firebase`, `src/hooks`, `src/lib`, and `src/types`. Native code is split into `src-tauri/src/auth`, `runner`, `languages`, `judge`, and `commands`. The runner uses a `LanguageAdapter` per language; adapters own executable discovery and argument construction. Firestore rules and index definitions are at the repository root; Firebase emulator test notes are under `firebase/tests`.

## Problem-solving workspace

Question routes open a split workspace with a resizable problem panel and Monaco editor. A second keyboard-accessible divider resizes the execution area. Panel dimensions are harmless local UI preferences and persist on this device. The problem panel keeps the selected company's context, question details, constraints, and public sample input/output together.

The language menu uses `detect_languages` from the Rust runner and intersects its supported adapters with the question's `allowedLanguages`. Installed toolchains are selectable; configured but missing toolchains remain visible but disabled, with a PATH hint. Languages the native runner does not report are omitted. Monaco follows the app's dark/light theme, offers editor-local run/submit shortcuts (`Ctrl/Cmd+Enter` and `Ctrl/Cmd+Shift+Enter`), and uses the font-size, tab-size, and minimap preferences from Settings.

Code drafts are autosaved in local storage under the signed-in user, week, question, and language. Switching language restores that language's draft or the question's starter code; Reset asks before replacing the current draft. A per-question elapsed timer also resumes from a local start timestamp. Drafts and test input stay on the device and are not written to Firestore.

Run executes the selected published sample input or custom input through the local Rust runner. Submit calls the local `judge_submission` command with the question's published examples; results are sample checks, not an authoritative contest score. Hidden `judgeTests` remain admin-only in Firestore and are never fetched by the normal workspace. Test Cases, Test Results, Console, and Compile Output each have a separate bottom-panel view.

## Local setup

Requirements: Node.js, pnpm, Rust, and the platform dependencies required by Tauri v2. Local execution detects tools from `PATH`; installation locations are not hard-coded. Install the toolchains you want to use:

- Python 3 (`python` or `python3`)
- A C++20 compiler (`g++` or `clang++`)
- A JDK providing both `javac` and `java`
- Node.js (`node`)
- Rust (`rustc`), retained for existing Rust questions

The toolchain is detected when Settings refreshes or the editor loads its compiler list. Detection confirms that the executable responds to its version command; it cannot guarantee every SDK or standard-library pairing will compile. On Windows, `clang++` must be paired with a compatible C++ standard library/toolchain. Java submissions use the controlled source filename `Main.java` and an entry class named `Main`.

1. Install JavaScript dependencies with `pnpm install`.
2. Copy `.env.example` to `.env.local` and fill it with the Firebase Web App values already provided for this project. The local `.env.local` is ignored by Git. `VITE_FIREBASE_MEASUREMENT_ID` is optional and currently unused.
3. Start the desktop app with `pnpm tauri:dev`. For frontend-only development use `pnpm dev`.

The existing Firebase project alias is recorded in `.firebaserc`; keep the existing local Firebase Web App values in `.env.local`. The sample environment file documents the required variable names without adding credentials. Deploy Firestore rules and indexes with the Firebase CLI when signed into the configured project:

```sh
firebase deploy --only firestore:rules,firestore:indexes
```

Google sign-in accepts only verified `@kiit.ac.in` Google accounts. In the Tauri app, Rust binds a temporary listener to `127.0.0.1` on an OS-assigned port and creates a cryptographically random, one-use state value. Tauri opens `http://localhost:<port>/login` in the system browser; that local page initializes Firebase with the existing Web App config and runs `GoogleAuthProvider` plus `signInWithPopup`. The page checks the verified email and Google provider, then POSTs the short-lived provider credential to the same local listener. No credential is put in a URL or application log. Rust validates the callback state and returns the credential once to the React process, which uses `GoogleAuthProvider.credential` and `signInWithCredential`, validates Firebase's resulting identity again, and clears the temporary credential. The listener closes after the callback or a five-minute timeout. Google authentication never runs inside the Tauri WebView. Frontend-only browser development uses Firebase's ordinary browser popup flow.

The React client uses Firebase local persistence (IndexedDB, with browser local persistence as a fallback) and restores the session when the app starts. A first verified KIIT sign-in creates `users/{uid}` with the `guest` role; the role is loaded from Firestore on session restore. On an uninitialized database, only the verified Google account `24052392@kiit.ac.in` sees **Initialize Administrator Account**. That one-time Firestore transaction promotes its guest profile, creates the immutable `system/bootstrap` lock, and writes a linked audit record atomically. Firestore Security Rules require all three writes together and reject any later bootstrap or lock modification. No Firebase Console role edit is needed. After setup, all role changes go through the regular Admin → Users interface and create append-only audit records.

## Firestore collections

- `users/{uid}` — identity fields, role, creation time, and last sign-in time. Users can create only their own initial guest profile and update their display name, photo, and last sign-in time. Identity and role fields remain immutable to the user.
- `weeks/{weekId}` — company, schedule, publication status, penalty, creator, and timestamps. Verified KIIT users can read published and archived weeks; drafts stay private to admins.
- `weeks/{weekId}/questions/{questionId}` — problem description, constraints, examples, starter code, allowed languages, limits, points, and publication status.
- `weeks/{weekId}/questions/{questionId}/judgeTests/{testId}` — hidden test inputs and expected outputs; only admins can read or manage them.
- `attempts/{attemptId}` — owner-scoped progress, solve time, language, and failed-submission count.
- `submissions/{submissionId}` — immutable, owner-scoped code and local sample-judge results. Scores are user-reported and never grant leaderboard writes.
- `leaderboards/{weekId}/entries/{uid}` — administrator-managed standings for one challenge week.
- `auditLogs/{logId}` — admin-readable, append-only records for administrative changes.
- `system/bootstrap` — immutable record linking the one-time initial admin promotion to its audit record; `system/settings` stores shared application settings.

The app uses reusable typed Firestore converters and path builders in `src/firebase/converters.ts` and `src/firebase/collections.ts`. Feature services build typed queries and atomic admin writes on top. Required compound indexes are in `firestore.indexes.json`.

## Local execution limits

Compilation and execution happen on the student's computer. The app exposes only the fixed `detect_languages`, `get_language_versions`, `run_code`, `cancel_run`, and `judge_submission` Tauri commands; React cannot choose an executable or send arbitrary process arguments. The Rust adapters invoke toolchains directly with argument arrays, never through shell interpolation. Each run uses a random temporary directory, a controlled source filename, file-backed stdin, and bounded concurrent stdout/stderr capture using the question's configured output limit (capped at 1 MiB combined). Execution has a wall-clock limit (100 ms–10 s) and compilation is capped at 20 s. Cancellation and limits terminate the process tree where the operating system permits. Temporary run files are deleted when the operation ends.

This is local execution on the user's machine, **not a secure remote sandbox**. The runner does not isolate filesystem or network access or enforce memory limits; submitted programs execute with the current user's local permissions. Run only code you trust. Judging currently uses the published sample cases present in the desktop client; hidden tests are not sent to a server. A local score is user-reported data and does not update the admin-managed leaderboard automatically. These local results must not be treated as authoritative contest results.

## Firestore rules tests

Install Java and the Firebase CLI, then run `pnpm test:rules`. This starts the Firestore Emulator against a `demo-` project ID and runs `firebase/tests/firestore.rules.test.js`; it does not use the configured production project. The test suite covers unauthenticated, non-KIIT, guest, member, and admin access, role escalation, profile ownership, week administration, role assignment, and attempt ownership.

The authenticated shell's Admin route checks the role loaded from `users/{uid}` before rendering admin tools. That route guard is a navigation and UX boundary only; Firestore Security Rules remain authoritative for all data access and writes.

## Development checks

```sh
pnpm format
pnpm lint
pnpm typecheck
pnpm test:auth
pnpm test:shell
pnpm test:weeks
cargo test --manifest-path src-tauri/Cargo.toml auth::loopback::tests
pnpm test:rules
cargo fmt --manifest-path src-tauri/Cargo.toml
cargo clippy --manifest-path src-tauri/Cargo.toml --all-targets --all-features -- -D warnings
cargo test --manifest-path src-tauri/Cargo.toml
cargo check --manifest-path src-tauri/Cargo.toml
pnpm build
```

The authentication policy tests cover exact KIIT domain and verified Google provider checks. Rust unit tests cover matching one-time callback state and duplicate callback rejection. The system-browser OAuth exchange requires network access to Firebase and Google while signing in; the local listener itself is loopback-only and does not depend on a paid Firebase service.

Weekly Questions selection tests cover timestamp-based active, upcoming, completed, archived, and empty states. Firestore Emulator rules tests verify that both KIIT guests and members can read archived challenges while drafts and hidden judge tests remain protected.

## Security model

`firestore.rules` requires a signed-in account with a verified email ending exactly in `@kiit.ac.in`, and reads the current role from `users/{uid}.role`. The initial admin promotion is limited to the fixed account above and uses `getAfter()` to bind the role, bootstrap lock, and audit record to one atomic commit. The lock cannot be updated or deleted. Other users cannot change their role, identity, creation time, another user's profile, or another user's attempts or submissions. Week and question content, hidden tests, later role assignments, shared settings, audit records, and leaderboard snapshots are controlled by admin rules. New rule tests belong in the Firestore Emulator suite and should be run before deploying rules. This Spark-compatible design uses Firebase client SDK access and Firestore rules only; it does not require Cloud Functions, custom claims, an Admin SDK, or paid server infrastructure.
