# IoT Lab Coding Arena

A Tauri desktop workspace for weekly competitive-programming challenges from the KIIT IoT Lab. Students sign in with a verified `@kiit.ac.in` Google account, browse current and archived company question sets, and compile, run, and judge sample cases on their own computer.

## Architecture

- **Desktop shell:** Tauri v2, with narrow native Rust commands for language detection/version reporting, local compilation and execution, run cancellation, local judging, and a temporary localhost authentication bridge.
- **Frontend:** React, TypeScript, Vite, pnpm, Tailwind CSS, React Router, TanStack Query, and Monaco Editor. The default surface is a dark, editor-first Instrument Bench.
- **Authenticated shell:** a persistent collapsible sidebar links to Weekly Questions, Leaderboard, and Settings; Admin appears only for the Firestore `admin` role. The account menu shows the Google profile and sign-out action. Sidebar width and dark/light/system theme preferences stay locally on the device; `Ctrl+B` toggles the sidebar.
- **Weekly Questions:** selects the live company week from Firestore `startsAt`/`endsAt` timestamps, falls forward to the nearest upcoming week or back to the latest completed/archive week, and reads questions and per-user progress only for the selected week. Week summaries load 52 at a time; older archive pages load on demand. Rows deep-link to `/week/:weekId/question/:questionId`, which opens the local editor and problem statement. Guest and member solving access is identical.
- **Identity and data:** Firebase Authentication with Google sign-in and Cloud Firestore. The React Firebase SDK owns the persistent user session and reads and writes Firestore directly under `firestore.rules`; there is no application server.
- **Roles:** `users/{uid}.role` stores `guest`, `member`, or `admin`. A verified student is created as a guest at first sign-in; administrators manage roles from Admin → Users. That panel supports name/email search, role filters, joined/last-login dates, and explicit confirmation for granting or removing admin access. Firestore Rules allow role changes only from an existing admin and require the user, public profile, and a linked append-only audit record to change atomically. A user cannot change their own role through profile updates, and the current admin cannot demote themselves in the interface. Spark-only Rules cannot guarantee that at least one admin remains if an admin removes another admin; the interface warns about this limitation. Login does not ask users to choose a role, and roles are not custom Auth claims.
- **Weekly leaderboard:** standings are derived from attempts for the selected published or archived week; the app does not trust administrator or user-written score totals. It ranks solved-question count, then total penalty (elapsed solve time plus configured failed-submission minutes), then earlier final solve time. Only participants with at least one attempt appear; attempts without an accepted solve remain at zero solved. Results are cached for one minute, read in pages of up to 500 attempts, and use only the corresponding safe public profiles. No realtime listeners or cloud aggregation are used.
- **Admin competition management:** the role-guarded Admin route provides Weeks, Questions, and Users workspaces. Administrators can edit and duplicate weeks, publish/unpublish or archive them, and delete only empty draft weeks. Questions support ordering, duplicate/archive/delete, Markdown statement preview, per-language starter code, and editable sample and judge tests. Publication checks title, statement, language configuration, starter code for every selected language, and at least one judge test. Safe deletions refuse to remove weeks or questions that already have child questions or attempts. Firestore Security Rules authorize every write independently of route visibility. The user panel intentionally omits solved totals because Spark-only clients have no trusted aggregate and per-user attempt reads would add cost.

The main UI is organized under `src/app`, `src/auth`, `src/components`, `src/features`, `src/firebase`, `src/hooks`, `src/lib`, and `src/types`. Native code is split into `src-tauri/src/auth`, `runner`, `languages`, `judge`, and `commands`. The runner uses a `LanguageAdapter` per language; adapters own executable discovery and argument construction. Firestore rules and index definitions are at the repository root; Firebase emulator test notes are under `firebase/tests`.

## Problem-solving workspace

Question routes open a split workspace with a resizable problem panel and Monaco editor. A second keyboard-accessible divider resizes the execution area. Panel dimensions are harmless local UI preferences and persist on this device. The problem panel keeps the selected company's context, question details, constraints, and public sample input/output together.

The language menu uses `detect_languages` from the Rust runner and intersects its supported adapters with the question's `allowedLanguages`. Installed toolchains are selectable; configured but missing toolchains remain visible but disabled, with a PATH hint. Languages the native runner does not report are omitted. Monaco follows the app's dark/light theme and locally saved font-size, tab-size, word-wrap, and minimap settings. Default language and compact/comfortable density are local preferences too. Settings also shows the current compiler versions, a cached week summary, application/platform details, and a low-frequency Firestore connectivity check; it never displays authentication tokens. Resetting preferences preserves code drafts and the sign-in session.

Run and submit shortcuts are `Ctrl/Cmd+Enter` and `Ctrl/Cmd+Shift+Enter`; `Ctrl/Cmd+B` collapses or expands the sidebar. Settings uses the same compiler detection API as the editor and allows an explicit refresh.

Code drafts and custom run input stay on the device; drafts are autosaved in local storage under the signed-in user, week, question, and language. Switching language restores that language's draft or the question's starter code; Reset asks before replacing the current draft. Opening a question creates or reuses its deterministic Firestore attempt. The elapsed timer uses immutable server `startedAt`; a low-frequency server-timestamp heartbeat estimates local clock drift. Closing the app does not pause or restart the timer. Submission writes are transactional, while editor drafts and custom input are not streamed to Firestore.

Run executes the selected public sample input or custom input through the local Rust runner. A sample can override the question's default time limit. Submit fetches the question's separate `judgeTests`, invokes the Rust `LocalJudge` with per-test time-limit overrides, and records an aggregate local result. The workspace never displays judge inputs, expected outputs, or individual hidden-case results. This is local feedback, not an authoritative contest score; see [SECURITY.md](SECURITY.md).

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

Google sign-in accepts only verified `@kiit.ac.in` Google accounts. In the Tauri app, Rust binds a temporary listener to `127.0.0.1` on an OS-assigned port and creates a cryptographically random, one-use state value. Tauri opens `http://localhost:<port>/login` in the system browser; that local page initializes Firebase with the existing Web App config and runs `GoogleAuthProvider` plus `signInWithPopup`. The page validates the Google identity and POSTs only the short-lived Google ID token to the same loopback listener. The token is never put in a URL or application log. Rust checks the callback state and returns the ID token once to the React process, which exchanges it with `signInWithCredential`, validates Firebase's resulting identity again, and clears the temporary references. The listener closes after the callback or a five-minute timeout. Google authentication never runs inside the Tauri WebView. Frontend-only browser development uses Firebase's ordinary browser popup flow.

The React client uses Firebase local persistence (IndexedDB, with browser local persistence as a fallback) and restores the session when the app starts. A first verified KIIT sign-in creates `users/{uid}` with the `guest` role; the role is loaded from Firestore on session restore. On an uninitialized database, only the verified Google account `24052392@kiit.ac.in` sees **Initialize Administrator Account**. That one-time Firestore transaction promotes its guest profile, creates the immutable `system/bootstrap` lock, and writes a linked audit record atomically. Firestore Security Rules require all three writes together and reject any later bootstrap or lock modification. No Firebase Console role edit is needed. After setup, all role changes go through the regular Admin → Users interface and create append-only audit records.

## Settings and device preferences

Settings shows the signed-in profile and Firestore role without providing a role-edit control. Theme, density, editor font/tab size, wrapping, minimap, default language, and harmless panel layout preferences are stored locally on the device. The compiler section reports the Rust runner's detected language commands and versions. Application diagnostics show the Firebase project ID, authenticated UID, app/Tauri versions, platform, current featured week, and a low-frequency Firestore connectivity check; credentials and authentication tokens are never displayed. Resetting preferences restores UI defaults while preserving saved code drafts and the sign-in session.

## Firestore collections

- `users/{uid}` — identity fields, role, creation time, and last sign-in time. Users can create only their own initial guest profile and update their display name, photo, and last sign-in time. Identity and role fields remain immutable to the user. `roleChangeAuditId` links an administrator role update to its audit record within the same atomic write.
- `publicProfiles/{uid}` — only `uid`, `displayName`, `photoURL`, and `role`; it contains no email. Profile sync, administrator role assignment, and first-admin bootstrap update this projection atomically with `users/{uid}`. Verified KIIT users can read it for standings.
- `weeks/{weekId}` — company, schedule, status (`draft`, `scheduled`, `active`, `completed`, or `archived`), penalty, creator, and timestamps. The old `published` status remains readable for existing week documents. Drafts stay private to admins.
- `weeks/{weekId}/questions/{questionId}` — problem description in Markdown, constraints, ordered sample tests in `examples`, per-language starter code, allowed languages, limits, points, and publication/archive flags. Sample test changes save with the parent question.
- `weeks/{weekId}/questions/{questionId}/judgeTests/{testId}` — separate judge inputs and expected outputs with ordering and optional per-test time limits. Admins manage them; verified KIIT users can read them for local judging when the parent question and week are visible. The UI does not show their definitions, but client-side data is extractable.
- `attempts/{uid~weekId~questionId}` — one owner-scoped attempt per question, created idempotently with server timestamps. `startedAt` is immutable; a low-frequency server heartbeat estimates local clock drift without pausing or restarting the timer.
- For leaderboard reads, verified KIIT users can query attempts in published or archived weeks, with a maximum of 500 documents per request. The exposed attempt records contain progress metadata and a UID, not email or source code. Other-week or direct cross-user attempt reads remain blocked.
- `submissions/{submissionId}` — immutable owner-scoped status, runtime, and test counts. Each submission is transactionally linked to its attempt update; statuses are client-reported local-judge results and cannot prove code execution.
- `leaderboards/{weekId}/entries/{uid}` — legacy administrator-managed snapshots retained for compatibility; the current leaderboard does not use these values.
- `auditLogs/{logId}` — admin-readable, append-only records for administrative changes. Role-assignment records include target UID/email, old/new role, performer, and server `performedAt`.
- `system/bootstrap` — immutable record linking the one-time initial admin promotion to its audit record; `system/settings` stores shared application settings.

The app uses reusable typed Firestore converters and path builders in `src/firebase/converters.ts` and `src/firebase/collections.ts`. Feature services build typed queries and atomic admin writes on top. Required compound indexes are in `firestore.indexes.json`.

The leaderboard service pages through the selected week's attempts and batch-reads only the public profiles for UIDs present in those attempts. TanStack Query keeps week results for one minute and avoids realtime listeners. Because the app has no trusted server or aggregate, the first read must inspect all attempts for that week; this costs reads in proportion to the number of attempts. Standings reflect client-reported local-judge state and are not tamper-proof.

To load synthetic guest/member/admin fixtures, equal solved counts and penalties, and an unsolved entrant into a local Firestore Emulator, first start `firebase emulators:start --project demo-iotlab-coding-arena --only firestore`, then run `pnpm seed:leaderboard` in another terminal. The seed script clears only the running local emulator and writes development-only records; it refuses non-local emulator hosts and cannot target the configured Firebase project.

## Local execution limits

Compilation and execution happen on the student's computer. Tauri exposes only `auth_start_google_login`, `detect_languages`, `get_language_versions`, `run_code`, `cancel_run`, and `judge_submission`; it does not expose shell or filesystem access. React cannot choose an executable or pass process arguments. Rust adapters invoke fixed toolchains directly with argument arrays. Runs accept at most 256 KiB source and 1 MiB stdin, use random private temporary directories and controlled filenames, and cap each run's captured output at 1 MiB. Compilation is capped at 20 s; execution at 10 s. At most two run/judge processes execute concurrently, and retained output-reader threads are capped at 16. A judge request accepts at most 50 tests and 4 MiB of combined case data, and captured test output is capped at 1 MiB total. Compiler detection is bounded to two seconds and 16 KiB output. Invalid UTF-8 output is decoded lossily. Unix temporary run directories use mode `0700`; Windows inherits the current user's temp-directory ACL. Process tree termination is best-effort, not a sandbox guarantee.

`LocalJudge` compiles once, applies each test's timeout override or the question timeout as a fallback, stops at the first failure, and returns `ACCEPTED`, `WRONG_ANSWER`, `COMPILE_ERROR`, `RUNTIME_ERROR`, `TIME_LIMIT_EXCEEDED`, or `OUTPUT_LIMIT_EXCEEDED`. Output comparison normalizes CRLF and bare CR to LF, strips trailing spaces/tabs per line, ignores final newlines, and preserves internal whitespace. Temporary run files are deleted when the operation ends normally.

This is local execution on the user's machine, **not a secure remote sandbox**. The runner does not isolate filesystem or network access or enforce memory limits; submitted programs execute with the current user's local permissions. Run only code you trust. Judge tests are sent to the client for local execution and can be extracted or manipulated by technically sophisticated users. Firestore rules keep records consistent but cannot verify the truth of local results. The derived leaderboard reads those client-reported attempts, so users can forge or manipulate local outcomes; standings are progress feedback, not authoritative contest results.

## Firestore rules tests

Install Java and the Firebase CLI, then run `pnpm test:rules`. This starts the Firestore Emulator against a `demo-` project ID and runs `firebase/tests/firestore.rules.test.js`; it does not use the configured production project. The suite also verifies public profile privacy, attempt query boundaries, bootstrap atomicity, and that both guests and members are denied week, question/sample, and judge-test writes even through direct SDK calls. Run `pnpm test:leaderboard` for ranking order and tie-breaker tests, and `pnpm seed:leaderboard` for a local UI fixture. `pnpm test:timer` covers timer offset and restart behavior.

The authenticated shell's Admin route checks the role loaded from `users/{uid}` before rendering admin tools. That route guard is a navigation and UX boundary only; Firestore Security Rules remain authoritative for all data access and writes.

## Development checks

```sh
pnpm format
pnpm lint
pnpm typecheck
pnpm test:auth
pnpm test:shell
pnpm test:weeks
pnpm test:settings
cargo test --manifest-path src-tauri/Cargo.toml auth::loopback::tests
pnpm test:rules
cargo fmt --manifest-path src-tauri/Cargo.toml
cargo clippy --manifest-path src-tauri/Cargo.toml --all-targets --all-features -- -D warnings
cargo test --manifest-path src-tauri/Cargo.toml
cargo check --manifest-path src-tauri/Cargo.toml
pnpm build
```

The authentication policy tests cover exact KIIT domain and verified Google provider checks. Rust unit tests cover matching one-time callback state and duplicate callback rejection. The system-browser OAuth exchange requires network access to Firebase and Google while signing in; the local listener itself is loopback-only and does not depend on a paid Firebase service.

Weekly Questions selection tests cover timestamp-based active, upcoming, completed, archived, and empty states. Firestore Emulator rules tests verify that KIIT guests and members can read published and archived challenges, while drafts and their judge tests remain protected. Judge tests for published/archived questions are client-readable for local judging and are never shown in the normal workspace UI.

## Security model

`firestore.rules` requires a signed-in account with a verified email ending exactly in `@kiit.ac.in`, and reads the current role from `users/{uid}.role`. The initial admin promotion is limited to the fixed account above and uses `getAfter()` to bind the role, bootstrap lock, and audit record to one atomic commit. The lock cannot be updated or deleted. Users cannot change their role, identity, creation time, or another user's records. Admin rules control week/question content, embedded public samples, judge-test writes, later role assignments, shared settings, audit records, and leaderboard snapshots. Eligible KIIT users can read judge tests because local judging needs the definitions on-device; that boundary does not make the tests secret. New rule tests belong in the Firestore Emulator suite and should be run before deploying rules. This Spark-compatible design uses Firebase client SDK access and Firestore rules only; it does not require Cloud Functions, custom claims, an Admin SDK, or paid server infrastructure. See [SECURITY.md](SECURITY.md) for the local-judge threat model.
