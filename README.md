# IoT Lab Coding Arena

A Tauri desktop workspace for weekly competitive-programming challenges from the KIIT IoT Lab. Students sign in with a verified `@kiit.ac.in` Google account, browse published questions, and compile, run, and judge sample cases on their own computer.

## Architecture

- **Desktop shell:** Tauri v2, with native Rust commands for compiler detection, compilation, execution, sample judging, and a small Firebase ID-token session bridge.
- **Frontend:** React, TypeScript, Vite, pnpm, Tailwind CSS, React Router, TanStack Query, and Monaco Editor. The default surface is a dark, editor-first Instrument Bench.
- **Identity and data:** Firebase Authentication with Google sign-in and Cloud Firestore. The browser Firebase SDK reads and writes data directly under `firestore.rules`; there is no application server.
- **Roles:** `users/{uid}.role` stores `guest`, `member`, or `admin`. A verified student is created as a guest at first sign-in; administrators assign later role changes. Login does not ask users to choose a role, and roles are not custom Auth claims.

The main UI is organized under `src/app`, `src/auth`, `src/components`, `src/features`, `src/firebase`, `src/hooks`, `src/lib`, and `src/types`. Native code is split into `src-tauri/src/auth`, `runner`, `languages`, `judge`, and `commands`. Firestore rules and index definitions are at the repository root; Firebase emulator test notes are under `firebase/tests`.

## Local setup

Requirements: Node.js, pnpm, Rust, and the platform dependencies required by Tauri v2. Install the compiler(s) you want to use: `rustc`, `g++` (C++20), and/or Python 3. The app detects them at runtime.

1. Install JavaScript dependencies with `pnpm install`.
2. Copy `.env.example` to `.env.local` and fill it with the Firebase Web App values already provided for this project. The local `.env.local` is ignored by Git. `VITE_FIREBASE_MEASUREMENT_ID` is optional and currently unused.
3. Start the desktop app with `pnpm tauri:dev`. For frontend-only development use `pnpm dev`.

The existing Firebase project alias is recorded in `.firebaserc`; keep the existing local Firebase Web App values in `.env.local`. The sample environment file documents the required variable names without adding credentials. Deploy Firestore rules and indexes with the Firebase CLI when signed into the configured project:

```sh
firebase deploy --only firestore:rules,firestore:indexes
```

Google sign-in accepts verified `@kiit.ac.in` accounts. The Firebase Authentication authorized domain must include the configured local development host. To initialize the first administrator, have that person sign in once, then change their `users/{uid}.role` from `guest` to `admin` in the Firestore console. Client rules intentionally prevent self-promotion, so there is no client-side first-admin shortcut. Afterwards, admins can assign roles in the app; role changes and other admin writes add append-only audit records.

## Firestore collections

- `users/{uid}` — identity fields, role, creation time, and last sign-in time. Users can create only their own initial guest profile and update their display name, photo, and last sign-in time. Identity and role fields remain immutable to the user.
- `weeks/{weekId}` — company, schedule, publication status, penalty, creator, and timestamps.
- `weeks/{weekId}/questions/{questionId}` — problem description, constraints, examples, starter code, allowed languages, limits, points, and publication status.
- `weeks/{weekId}/questions/{questionId}/judgeTests/{testId}` — hidden test inputs and expected outputs; only admins can read or manage them.
- `attempts/{attemptId}` — owner-scoped progress, solve time, language, and failed-submission count.
- `submissions/{submissionId}` — immutable, owner-scoped code and local sample-judge results. Scores are user-reported and never grant leaderboard writes.
- `leaderboards/{weekId}/entries/{uid}` — administrator-managed standings for one challenge week.
- `auditLogs/{logId}` — admin-readable, append-only records for administrative changes.
- `system/bootstrap` and `system/settings` — admin-managed setup marker and shared application settings.

The app uses reusable typed Firestore converters and path builders in `src/firebase/converters.ts` and `src/firebase/collections.ts`. Feature services build typed queries and atomic admin writes on top. Required compound indexes are in `firestore.indexes.json`.

## Local judging limits

Compilation and execution happen on the student's computer, not in a trusted server sandbox. The native runner applies input/source/output caps and a wall-clock timeout, but it does not isolate filesystem or network access, enforce memory limits, or safely terminate every child process spawned by a submission. Run only code you trust. Judging currently uses the published sample cases present in the desktop client; hidden tests are not sent to a server. A local score is user-reported data and does not update the admin-managed leaderboard automatically. These local results must not be treated as authoritative contest results.

## Firestore rules tests

Install Java and the Firebase CLI, then run `pnpm test:rules`. This starts the Firestore Emulator against a `demo-` project ID and runs `firebase/tests/firestore.rules.test.js`; it does not use the configured production project. The test suite covers unauthenticated, non-KIIT, guest, member, and admin access, role escalation, profile ownership, week administration, role assignment, and attempt ownership.

## Development checks

```sh
pnpm format
pnpm lint
pnpm typecheck
pnpm test:rules
cargo fmt --manifest-path src-tauri/Cargo.toml
cargo check --manifest-path src-tauri/Cargo.toml
pnpm build
```

## Security model

`firestore.rules` requires a signed-in account with a verified email ending exactly in `@kiit.ac.in`, and reads the current role from `users/{uid}.role`. Users cannot change their role, identity, creation time, another user's profile, or another user's attempts or submissions. Week and question content, hidden tests, role assignments, shared settings, audit records, and leaderboard snapshots are controlled by admin rules. New rule tests belong in the Firestore Emulator suite and should be run before deploying rules. This Spark-compatible design uses Firebase client SDK access and Firestore rules only; it does not require Cloud Functions, custom claims, an Admin SDK, or paid server infrastructure.
