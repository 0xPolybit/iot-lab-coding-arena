# IoT Lab Coding Arena

IoT Lab Coding Arena is a Tauri desktop app for KIIT students to practice interview questions from company-specific sheets. It combines a Monaco coding workspace with local compilation and judging, Firestore-backed attempts, and standings derived from saved scores and elapsed coding time. The current release is v0.2.0.

## 1. What the application does

Students sign in with a verified Google account ending in @kiit.ac.in, browse company interview sheets in the questions bank, edit and run solutions locally, submit to the local judge, and review overall or company-specific standings. Sheets have no contest window or deadline. Administrators manage company sheets, questions, tests, and user roles. Guest and member accounts have the same solving access.

## 2. Architecture

- **Desktop:** Tauri v2 and Rust. Narrow native commands handle the system-browser login bridge, compiler discovery, compilation, execution, cancellation, and local judging.
- **Frontend:** React, TypeScript, Vite, pnpm, Tailwind CSS, React Router, TanStack Query, Monaco Editor, and Radix UI primitives. The dark-first “Instrument Bench” keeps the editor central and problem context beside it.
- **Authentication/data:** Firebase Authentication and the Firestore client SDK. There is no application server.
- **Native source:** src-tauri/src/auth, runner, languages, judge, and commands.
- **Frontend source:** src/app, auth, components, features, firebase, hooks, lib, and types.
- **Firebase configuration:** firestore.rules, firestore.indexes.json, firebase.json, and .firebaserc at the repository root.

The authenticated shell provides Questions bank, Leaderboard, and Settings. The questions bank is a grid of companies, searchable by company name and sheet title; each company page lists its questions and shows a sheet switcher when a company has several sheets. Leaderboards can show the overall standings or a single company sheet. Admin routes add Company Sheets, Questions, and Users. Firestore Rules remain authoritative; hiding an admin route is not an authorization check.

The repository includes company question folders under `questions/<Company>/<question>/`. The Google sheet contains the 154 entries from Google's Thirty Days CSV snapshot; see [questions/Google/README.md](questions/Google/README.md). At runtime, company folder sheets and their questions, sample cases, starter code, and judge cases load from the public GitHub raw catalog at `src/data/companyQuestionPacks.json`; the app keeps a packaged copy for offline use. This catalog is public, including judge tests. Administrators can still create and manage custom sheets in Firestore. The generator discovers each company folder containing question subfolders with `problem.md`, follows the order in each company README, and updates the Firestore Rules allowlist used to validate submissions for repository questions. Development and production builds regenerate the catalog and allowlist; run `pnpm generate:company-packs` to regenerate them manually.

After the updated Firestore Rules are deployed, the first administrator launch removes the previous auto-imported repository question documents and their `weeks/{sheetId}` records from Firestore. It preserves user attempts, submissions, leaderboard snapshots, and audit history. An immutable `system/companyCatalog` marker confirms that the new Rules are active before deletion begins; on older Rules, the app leaves data untouched and tells the administrator to deploy them. The cleanup is idempotent and runs once per administrator profile on that installation. New repository questions are never written to Firestore.

## 3. Spark-only Firebase design

The application is designed for Firebase Spark. It uses Firebase Authentication, client-side Firestore SDK operations, transactions, batched writes, and Firestore Security Rules. It does not require Cloud Functions, Cloud Run, Firebase Admin SDK, custom claims, service accounts, a paid server, or Blaze billing.

Roles live in users/{uid}.role. The first administrator uses a one-time atomic Firestore bootstrap. Later role changes are direct client SDK writes that Rules allow only from an existing admin and require a linked audit record.

## 4. Prerequisites

- Node.js 22 or later and pnpm 10.17.1.
- Stable Rust with the MSVC toolchain on Windows.
- The native platform dependencies listed by the [Tauri v2 prerequisites guide](https://v2.tauri.app/start/prerequisites/).
- Java 21 or later to run the Firestore Emulator in the current CI workflow.
- Firebase CLI for local emulator and Firestore rules/index deployment commands.
- Optional local compilers/interpreters: Python 3 (python or python3), C++ (g++ or clang++), a JDK (javac and java), Node.js (node), and Rust (rustc).

On Windows, Tauri requires Microsoft C++ Build Tools with **Desktop development with C++** and the Microsoft Edge WebView2 Runtime. MSI bundling also requires the Windows VBScript optional feature on systems where it is disabled. See the [Tauri Windows installer guide](https://v2.tauri.app/distribute/windows-installer/).

## 5. Environment variables

Copy .env.example to .env.local and use the Firebase Web App values already configured for this project:

| Variable                          | Required | Purpose                                                |
| --------------------------------- | -------- | ------------------------------------------------------ |
| VITE_FIREBASE_API_KEY             | Yes      | Firebase Web App configuration                         |
| VITE_FIREBASE_AUTH_DOMAIN         | Yes      | Firebase Authentication                                |
| VITE_FIREBASE_PROJECT_ID          | Yes      | Firebase project                                       |
| VITE_FIREBASE_STORAGE_BUCKET      | Yes      | Firebase Web App configuration                         |
| VITE_FIREBASE_MESSAGING_SENDER_ID | Yes      | Firebase Web App configuration                         |
| VITE_FIREBASE_APP_ID              | Yes      | Firebase Web App configuration                         |
| VITE_MEASUREMENT_ID               | No       | Documented Firebase value; currently unused by the app |

The local .env.local file is ignored by Git. Never replace the developer’s existing values with invented credentials or commit a populated environment file. Production Firebase credentials are not needed in CI.

## 6. Firebase setup assumptions

The developer has already created the Firebase project, kept it on Spark, created Firestore, enabled Google Authentication, registered the Firebase Web App, configured its web values, and authorized localhost. The project alias in .firebaserc is iotlab-coding-arena-b0c9c; the emulator uses the isolated demo-iotlab-coding-arena project ID.

The browser sign-in requires the existing Firebase Web App configuration. Firestore rules and indexes are deployed separately with the Firebase CLI. Deploy Rules before installing this update so the company-catalog cleanup can safely remove the old question copies:

    firebase deploy --only firestore:rules,firestore:indexes

CI does not deploy anything and does not authenticate to the production project.

## 7. Local authentication flow

The Tauri WebView never displays Google’s login page. When a user starts sign-in:

1. Rust binds a temporary HTTP listener only to 127.0.0.1 on an OS-assigned port and creates a cryptographically random, one-use state.
2. Tauri opens the system browser to the local login page.
3. That page initializes Firebase from the existing Web App values and uses GoogleAuthProvider with signInWithPopup.
4. The browser validates the Google provider, verified email, and KIIT domain, then POSTs the short-lived Google ID token to the same loopback listener.
5. Rust checks the callback origin, host, state, size, and one-use lifecycle. It returns the credential once to the React process.
6. React exchanges it with Firebase Authentication, checks the Firebase identity again, and discards its temporary credential references. The listener closes after callback or timeout.

Firebase persists the normal authenticated session locally and restores it on app launch. The app clears account-scoped TanStack Query data when the signed-in UID changes.

## 8. KIIT authentication restriction

Sign-in requires a Google provider identity, emailVerified == true, and an email whose domain ends exactly in @kiit.ac.in (case-insensitive). The login page does not allow users to choose a role. Non-KIIT accounts receive: “This application is available only to users with a @kiit.ac.in Google account.”

## 9. First-admin bootstrap

The fixed first administrator is 24052392@kiit.ac.in. On first login the account starts as guest. If the bootstrap lock is absent, that verified account sees **Initialize Administrator Account**. A single Firestore transaction promotes the profile, creates immutable system/bootstrap, updates the public profile, and writes its linked audit record. Rules use getAfter() to require the promotion and lock to commit together. The bootstrap screen is not a generic role-promotion path and cannot be used again after initialization.

After bootstrap, administrators assign roles through Admin → Users. The UI disables obvious self-demotion, but Spark-only Rules cannot guarantee that at least one admin remains if an administrator demotes another administrator.

## 10. Firestore model

Typed models and converters are in src/types/models.ts and src/firebase/converters.ts; collection paths and feature services are in src/firebase.

| Path                                                       | Purpose                                                                                                       |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| users/{uid}                                                | Private identity profile, role, creation time, last login, and linked role audit ID                           |
| publicProfiles/{uid}                                       | Safe display name, avatar, and role projection; no email                                                      |
| weeks/{sheetId}                                            | Admin-created company sheet title, company, logo, description, availability status, creator, and timestamps   |
| weeks/{sheetId}/questions/{questionId}                     | Admin-created problem statement, sample tests, starter code, languages, limits, points, and publication state |
| weeks/{sheetId}/questions/{questionId}/judgeTests/{testId} | Admin-created test input/output and optional per-test runtime limit for local judging                         |
| attempts/{uid~sheetId~questionId}                          | Deterministic owner-scoped elapsed-time total, progress, best question score, and score timestamp             |
| submissions/{submissionId}                                 | Append-only local judge result, test counts, and awarded score, linked atomically to the attempt              |
| leaderboards/{sheetId}/entries/{uid}                       | Legacy snapshots retained for compatibility; current standings do not trust them                              |
| auditLogs/{logId}                                          | Append-only administrative actions and role changes                                                           |
| system/bootstrap                                           | Immutable record of the one-time initial admin setup                                                          |
| system/settings                                            | Shared administrative settings                                                                                |

The Firestore collection retains its historical `weeks/{id}` path for admin-created sheets and for compatibility with existing local drafts and attempts. Repository-backed sheets are loaded from GitHub and have no question content documents in Firestore; generated Rules allow only question IDs in the repository catalog and bind their point values. The first administrator launch removes copies left by older app versions while retaining progress records. Custom Firestore sheets do not need `number`, `startsAt`, `endsAt`, or `penaltyMinutes`; old fields remain optional for compatibility. A published sheet stays available until an administrator archives it. Questions store sample cases in `examples`; judge cases live in the separate `judgeTests` subcollection. Attempt elapsed time is accumulated locally only while a question workspace is open. Opening a question reads the existing attempt without writing; leaving the question or submitting saves the cumulative `elapsedMs` total with a server `updatedAt`. Reopening resumes from that total, and closing the app flushes the current session before exit. Earlier attempts with `startedAt` remain readable and are converted when next updated.

## 11. Firestore Security Rules

firestore.rules requires a signed-in user with a verified @kiit.ac.in email. Authorization reads the user’s Firestore role, not custom claims. Rules enforce owner boundaries, immutable identity and attempt fields, atomic submission/attempt changes, admin-only competition writes, linked audit records for role changes, and the one-time bootstrap lock. Emulator tests exercise direct SDK access to prove the UI is not the security boundary.

## 12. Local compiler support

Rust exposes a fixed LanguageAdapter set for Rust, Python, C++, Java, and JavaScript/Node.js. Compiler detection searches PATH rather than fixed installation locations and reports the selected executable/version. Configured but missing languages are disabled with an explanation; installed tools outside this supported list are not exposed. Java code uses Main.java and an entry class named Main.

Compiler detection is diagnostic: it does not guarantee a compatible SDK or standard library. Windows C++ depends on the installed compiler toolchain and standard library.

## 13. Local judging

Repository-backed company questions use a LeetCode-style `Solution.solve(...)` function contract: the editor starts with the question's typed parameters, the harness passes each case through those parameters, and the returned value is compared with the expected result. Mutating `void` questions are checked by serializing the first modified argument. Run compiles once and checks every public sample case; Submit checks samples and judge cases together. SQL/design questions without a normal method signature use a simple `solve(input: string)` adapter that accepts the full JSON fixture and returns raw JSON. Admin-created Firestore questions keep their existing stdin/stdout program contract.

The local judge enforces per-test timeout/output caps and normalizes line endings and trailing whitespace. Hidden case inputs and expected outputs remain public in the repository pack and are not shown in result details.

Each submission earns `floor(question points × passed cases / total cases)`; a user’s best score per question contributes to their selected sheet score or overall total across sheets. Higher scores rank first; ties go to the lower sum of saved active elapsed time. Sheet standings read attempts for that sheet. Overall standings query attempts in bounded batches of visible sheet IDs, then fetch public profiles in bounded batches; React Query caches results to limit repeat reads. No cloud-maintained aggregate or contest deadline is used. Firestore Rules bind the reported score to the submitted pass ratio, but cannot prove that the client-reported elapsed time or local result is honest.

This is **local judging**, not a trusted cloud judge. Judge data reaches the user’s computer and a determined user can inspect tests, modify the app, or manipulate locally reported outcomes and elapsed time. The leaderboard is practice progress feedback, not authoritative scoring. See [SECURITY.md](SECURITY.md).

## 14. Running development mode

    pnpm install --frozen-lockfile
    # Create .env.local from .env.example and fill it with the existing Firebase Web App values.
    pnpm tauri:dev

For frontend-only iteration, run pnpm dev. A valid Firebase environment is required at application startup. Company sheets have no open/close schedule; elapsed time counts only while the coding workspace is open and is saved on close or submit. The workspace uses a split problem/editor layout, Monaco themes follow dark/light/system appearance, and keyboard shortcuts include Ctrl/Cmd+Enter to run and Ctrl/Cmd+Shift+Enter to submit.

## 15. Firebase Emulator usage

The development fixtures use only the Firestore Emulator and a demo- project ID; they do not sign in to production or use production credentials.

For an emulator that stays running while you inspect its data:

    firebase emulators:start --project demo-iotlab-coding-arena --only firestore

In another terminal, seed its Firestore at 127.0.0.1:8080:

    pnpm seed:emulator

The seed writes fictitious guest/member/admin profiles, a published Google development sheet, an archived Microsoft sheet, three example questions with sample and judge tests, submissions, and attempts covering varied scores, elapsed times, and unsolved participants. Repository-backed Activision, Google, and Riot Games data loads from GitHub and is not seeded into Firestore. The seed writes only to the local emulator and refuses non-local emulator hosts. These Firestore profiles are development records, not Firebase Authentication accounts.

pnpm test:firebase starts an isolated emulator, runs the Rules suite, runs the seed as a smoke check, then stops the emulator. It is suitable for CI and does not preserve the data after it exits.

## 16. Testing and automated checks

    pnpm format:check
    pnpm lint
    pnpm typecheck
    pnpm test:unit
    pnpm test:function-runner
    pnpm build
    pnpm test:firebase
    cargo fmt --manifest-path src-tauri/Cargo.toml --all -- --check
    cargo check --manifest-path src-tauri/Cargo.toml
    cargo clippy --manifest-path src-tauri/Cargo.toml --all-targets -- -D warnings
    cargo test --manifest-path src-tauri/Cargo.toml

GitHub Actions runs frontend checks, Rust checks, and Firestore Emulator Rules/seed checks on pushes to main, pull requests, and manual dispatch. The emulator job uses a demo project and Java; no production Firebase credentials or deployments are required.

## 17. Building the Tauri application

With dependencies and .env.local configured:

    pnpm tauri:build

This runs the production TypeScript/Vite build and Tauri bundler. Bundled app and installer artifacts are written under src-tauri/target/release/bundle/. The frontend build alone is pnpm build.

## 18. Creating a Windows installer

Build on Windows using the MSVC Rust target, Microsoft C++ Build Tools, and WebView2 prerequisites described above:

    pnpm install --frozen-lockfile
    pnpm tauri:build

The current Tauri configuration requests all supported bundle targets. Windows installers appear under src-tauri/target/release/bundle/msi/ and src-tauri/target/release/bundle/nsis/ when the corresponding bundlers complete. The v0.2.0 WiX/MSI package uses the numeric Windows installer version 0.2.0.0. MSI requires VBScript enabled on Windows. Release binaries are unsigned unless a signing identity and signing process are configured; this repository does not contain signing credentials.

The v0.2.0 release publishes Windows x64 installers and Linux x64 packages through the GitHub release workflow. It includes function-style company question execution for Python, JavaScript, Java, C++, and Rust, and retains local runner limits for test counts, input size, output size, and execution time. Release builds receive the existing Firebase web configuration through GitHub Actions secrets; those values are embedded in the client bundle and are not Firebase Admin credentials.

## 19. Role management

- **Guest:** verified KIIT account that is not an IoT Lab member.
- **Member:** IoT Lab member.
- **Admin:** administrator.

Guest and member users have identical company-sheet solving permissions. Only an admin can create/edit company sheets, questions, sample/judge tests, and assign roles. Role changes must be performed by an existing admin and saved with the public profile and an audit record in an atomic write. The interface asks for explicit confirmation before granting/removing admin access and blocks obvious self-demotion. Rules remain the actual authorization boundary.

## 20. Security limitations

There is no trusted server or cloud judge. Local programs run under the current desktop user’s operating-system permissions; the runner limits inputs, outputs, compilation/execution duration, concurrency, and ordinary child-process trees, but does not isolate filesystem/network access or enforce memory limits. Do not run code you do not trust.

Judge tests are readable by an eligible client because local judging needs them. Users can inspect or alter local data, modify application code, and submit manipulated results. Firestore Rules can validate identity, ownership, field shapes, immutable fields, and atomic write relationships, but cannot prove code execution or enforce an honest score. Admin quorum and resistance to all quota abuse also cannot be guaranteed on Spark without a trusted backend. Read [SECURITY.md](SECURITY.md) before using this application for high-stakes competition decisions.
