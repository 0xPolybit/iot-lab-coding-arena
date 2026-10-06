# IoT Lab Coding Arena

A Tauri desktop workspace for weekly competitive-programming challenges from the KIIT IoT Lab. Students sign in with a verified `@kiit.ac.in` Google account, browse published questions, and compile, run, and judge sample cases on their own computer.

## Architecture

- **Desktop shell:** Tauri v2, with native Rust commands for compiler detection, compilation, execution, sample judging, and a small Firebase ID-token session bridge.
- **Frontend:** React, TypeScript, Vite, pnpm, Tailwind CSS, React Router, TanStack Query, and Monaco Editor. The default surface is a dark, editor-first Instrument Bench.
- **Identity and data:** Firebase Authentication with Google sign-in and Cloud Firestore. The browser Firebase SDK reads and writes data directly under `firestore.rules`; there is no application server.
- **Roles:** the absence of a `userRoles/{uid}` document means `guest`. An admin-managed Firestore document assigns `guest`, `member`, or `admin`. Login does not ask users to choose a role, and roles are not custom Auth claims.

The main UI is organized under `src/app`, `src/auth`, `src/components`, `src/features`, `src/firebase`, `src/hooks`, `src/lib`, and `src/types`. Native code is split into `src-tauri/src/auth`, `runner`, `languages`, `judge`, and `commands`. Firestore rules and index definitions are at the repository root; Firebase emulator test notes are under `firebase/tests`.

## Local setup

Requirements: Node.js, pnpm, Rust, and the platform dependencies required by Tauri v2. Install the compiler(s) you want to use: `rustc`, `g++` (C++20), and/or Python 3. The app detects them at runtime.

1. Install JavaScript dependencies with `pnpm install`.
2. Copy `.env.example` to `.env.local` and fill it with the Firebase Web App values already provided for this project. The local `.env.local` is ignored by Git. `VITE_FIREBASE_MEASUREMENT_ID` is optional and currently unused.
3. Start the desktop app with `pnpm tauri:dev`. For frontend-only development use `pnpm dev`.

The existing Firebase project alias is recorded in `.firebaserc`. Deploy Firestore rules and indexes with the Firebase CLI after reviewing the target project:

```sh
firebase deploy --only firestore:rules,firestore:indexes
```

Google sign-in accepts verified `@kiit.ac.in` accounts. The Firebase Authentication authorized domain must include the configured local development host. To initialize the first administrator, sign in once, then create `userRoles/{uid}` in the Firestore console with fields `uid` (the Firebase Auth UID), `role: "admin"`, `updatedAt` (timestamp), and `updatedBy` (bootstrap administrator identifier). Thereafter, admins can assign roles in the app. Never give ordinary users write access to `userRoles`.

## Firestore collections

- `users/{uid}` — student profile synchronized at sign-in.
- `userRoles/{uid}` — admin-managed role assignment; a missing record resolves to guest.
- `weeks/{weekId}` and `questions/{questionId}` — published weekly challenges and question statements. Sample cases are stored in each question for the local workspace.
- `attempts/{attemptId}` and `submissions/{submissionId}` — user-owned local attempt/result records.
- `leaderboardEntries/{uid}` — admin-managed leaderboard snapshots.
- `appSettings/{settingId}` — shared app preferences.

The frontend models for these records are in `src/types/models.ts`. Required compound query indexes are in `firestore.indexes.json`.

## Local judging limits

Compilation and execution happen on the student's computer, not in a trusted server sandbox. The native runner applies input/source/output caps and a wall-clock timeout, but it does not isolate filesystem or network access, enforce memory limits, or safely terminate every child process spawned by a submission. Run only code you trust. Judging currently uses the published sample cases present in the desktop client; hidden tests are not sent to a server. A local score is user-reported data and does not update the admin-managed leaderboard automatically. These local results must not be treated as authoritative contest results.

## Development checks

```sh
pnpm format
pnpm lint
pnpm typecheck
cargo fmt --manifest-path src-tauri/Cargo.toml
cargo check --manifest-path src-tauri/Cargo.toml
pnpm build
```

## Security model

`firestore.rules` limits signed-in student access to verified `@kiit.ac.in` accounts, keeps role writes administrator-only, and scopes profiles and personal records to their owner. Challenge publishing, role assignments, shared settings, and leaderboard snapshots are admin-controlled. Review the rules whenever adding a collection or changing its access pattern. This Spark-compatible design uses Firebase client SDK access and Firestore rules only; it does not require Cloud Functions, custom claims, an Admin SDK, or paid server infrastructure.
