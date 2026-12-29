# IoT Lab Coding Arena

IoT Lab Coding Arena is a Tauri desktop app for KIIT students to practice interview problems from company-specific sheets. It combines a Monaco coding workspace with local compilation and judging, Firestore-backed attempts, and standings derived from saved scores and elapsed coding time. The current release is v0.7.1. Open the Info dialog and select **Download app** to find the latest installers.

## Web app

Open the [Coding Arena website](https://0xpolybit.github.io/iot-lab-coding-arena/) and sign in with your KIIT account. You can browse problems, check events and standings, and view your profile there. Selecting a problem opens it in the desktop app. If the browser asks, allow it to open Coding Arena.

The handoff requires desktop v0.7.0 or newer. Install an update from [GitHub Releases](https://github.com/0xPolybit/iot-lab-coding-arena/releases/latest) if a link doesn't open. If using the Linux AppImage, run it once from its permanent location before opening a problem link.

The GitHub Pages workflow deploys from main with the same Firebase client configuration as the desktop release. Firebase Authentication must authorize the Pages hostname. For a local Pages build use `pnpm build --mode pages`.

## v0.6.0 highlights

- Get a certificate for finishing a company sheet. It opens when you solve the last problem, and stays on the company page.
- Get a certificate with your rank and solves for each marathon you took part in, once it ends.
- Save a certificate to Downloads as a PNG, or copy it as an image.
- Use the keyboard: Alt+1 to Alt+4 switch pages and Ctrl+K searches companies. Settings lists every shortcut.
- Turn on higher contrast or reduced motion in Settings, and skip straight to the main content with Tab.

## 1. What the application does

Students sign in with a verified Google account ending in @kiit.ac.in, browse company interview sheets in the Problems Bank, edit and run solutions locally, submit to the local judge, and review overall or company-specific standings. Sheets have no contest window or deadline. Sheets, problems and judge tests come from the public GitHub-backed catalog; administrators manage users and roles only. Guest and member accounts have the same solving access.

## 2. Architecture

- **Desktop:** Tauri v2 and Rust. Narrow native commands handle the system-browser login bridge, compiler discovery, compilation, execution, cancellation, and local judging.
- **Frontend:** React, TypeScript, Vite, pnpm, Tailwind CSS, React Router, TanStack Query, Monaco Editor, and Radix UI primitives. The dark-first “Instrument Bench” keeps the editor central and problem context beside it.
- **Authentication/data:** Firebase Authentication and the Firestore client SDK. There is no application server.
- **Native source:** src-tauri/src/auth, runner, languages, judge, and commands.
- **Frontend source:** src/app, auth, components, features, firebase, hooks, lib, and types.
- **Firebase configuration:** firestore.rules, firestore.indexes.json, firebase.json, and .firebaserc at the repository root.

The authenticated shell provides Problems Bank, Events, Leaderboard, and Settings. The Problems Bank is a grid of companies, searchable by company name and sheet title; each company page lists its problems and shows a sheet switcher when a company has several sheets. Events lists code marathons, which are defined in `src/features/events/marathons.ts`: students solve problems from one company sheet between two dates, and the one with the most solves, plus anyone who finishes the sheet, earns a badge shown on the leaderboard. Finishing a company sheet, or taking part in a marathon that has ended, gives the student a certificate they can copy as an image or save to Downloads as a PNG. Leaderboards can show the overall standings or a single company sheet. The Admin route manages users and roles only. Firestore Rules remain authoritative; hiding an admin route is not an authorization check.

The repository includes company problem folders under `questions/<Company>/<question>/`. The Google sheet has 42 problems, combining company-tagged problems from Google's Thirty Days CSV snapshot where available with unique supplemental ones; see [questions/Google/README.md](questions/Google/README.md). At runtime, company folder sheets and their problems, sample cases, starter code, and judge cases load from the public GitHub raw catalog at `src/data/companyQuestionPacks.json`; the app keeps a packaged copy for offline use. This catalog is public, including judge tests, and it is the only source of sheets, problems and judge tests; none of that content is stored in or read from Firestore. The generator discovers each company folder containing problem subfolders with `problem.md`, follows the order in each company README, and updates the Firestore Rules allowlist used to validate submissions for repository problems. Development and production builds regenerate the catalog and allowlist; run `pnpm generate:company-packs` to regenerate them manually.

## 3. Spark-only Firebase design

The application is designed for Firebase Spark. It uses Firebase Authentication, client-side Firestore SDK operations, transactions, batched writes, and Firestore Security Rules. It does not require Cloud Functions, Cloud Run, Firebase Admin SDK, custom claims, service accounts, a paid server, or Blaze billing.

Roles live in users/{uid}.role. The first administrator uses a one-time atomic Firestore bootstrap. Later role changes are direct client SDK writes that Rules allow only from an existing admin; the profile update changes the role and keeps the public profile in step, with no audit document.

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

The browser sign-in requires the existing Firebase Web App configuration. Firestore rules and indexes are deployed separately with the Firebase CLI:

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

The fixed first administrator is 24052392@kiit.ac.in. On first login the account starts as guest. If the bootstrap lock is absent, that verified account sees **Initialize Administrator Account**. A single Firestore transaction promotes the profile, creates immutable system/bootstrap, and updates the public profile. Rules use getAfter() to require the promotion and lock to commit together. The bootstrap screen is not a generic role-promotion path and cannot be used again after initialization.

After bootstrap, administrators assign roles through Admin → Users. The UI disables obvious self-demotion, but Spark-only Rules cannot guarantee that at least one admin remains if an administrator demotes another administrator.

## 10. Firestore model

Typed models and converters are in src/types/models.ts and src/firebase/converters.ts; collection paths and feature services are in src/firebase.

| Path                                    | Purpose                                                                                                                |
| --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| users/{uid}                             | Private identity profile, role, creation time, and last login                                                          |
| users/{uid}/drafts/{attemptId}          | Owner-only saved code, one string per language, with a server updatedAt                                                |
| publicProfiles/{uid}                    | Safe display name, avatar, and role projection; no email                                                               |
| attempts/{uid~sheetId~questionId}       | Deterministic owner-scoped elapsed-time total, progress, best problem score, and score timestamp                       |
| submissions/{submissionId}              | Append-only local judge result, test counts, and awarded score, linked atomically to the attempt                       |
| leaderboards/{sheetId}/entries/{uid}    | Leaderboard snapshots; current standings derive from attempts                                                          |
| leaderboards/{marathonId}/entries/{uid} | Badge earners of an ended marathon, saved when an admin publishes standings                                            |
| system/bootstrap                        | Immutable record of the one-time initial admin setup                                                                   |
| system/release                          | Owner-set latest published version read by the About dialog; signed-in KIIT users can read it, clients cannot write it |

Company sheets, problems and judge tests are not Firestore collections. They are loaded from the GitHub-backed catalog in `src/data/companyQuestionPacks.json`; generated Rules allow attempts and submissions only for catalog sheet and question IDs and bind their point values. No week, audit, settings or company-catalog documents are read or written. Attempts, submissions and leaderboard entries keep the stored field name `weekId` for compatibility with existing data; it holds the company sheet ID. Attempt elapsed time is accumulated locally only while a problem workspace is open. Opening a problem reads the existing attempt without writing; leaving the problem or submitting saves the cumulative `elapsedMs` total with a server `updatedAt`. Code drafts are saved to `users/{uid}/drafts/{attemptId}` (one string per language, at most 60,000 characters each, with a server `updatedAt`) when the problem is left or the app closes, every five minutes while it is open, and only when the text has changed. Only the owner can read or write them; leaderboard data stays readable to signed-in KIIT students as before. Reopening resumes from that total, and closing the app flushes the current session before exit. Earlier attempts with `startedAt` remain readable and are converted when next updated.

## 11. Firestore Security Rules

firestore.rules requires a signed-in user with a verified @kiit.ac.in email. Authorization reads the user’s Firestore role, not custom claims. Rules enforce owner boundaries, immutable identity and attempt fields, atomic submission/attempt changes, direct admin-only role updates, catalog-only attempt content, and the one-time bootstrap lock. Emulator tests exercise direct SDK access to prove the UI is not the security boundary.

## 12. Local compiler support

Rust exposes a fixed LanguageAdapter set for Rust, Python, C++, Java, and JavaScript/Node.js. Compiler detection searches PATH rather than fixed installation locations and reports the selected executable/version. Configured but missing languages are disabled with an explanation; installed tools outside this supported list are not exposed. Java code uses Main.java and an entry class named Main.

Compiler detection is diagnostic: it does not guarantee a compatible SDK or standard library. Windows C++ depends on the installed compiler toolchain and standard library.

## 13. Local judging

Repository-backed company problems use the problem's real LeetCode method contract: the editor starts with LeetCode's own starter snippet for the selected language, the harness passes each case through the method's parameters, and the returned value is compared with the expected result. If LeetCode editor data is unavailable, the app generates an equivalent starter from the repository signature. Mutating `void` problems are checked by serializing the first modified argument. Run compiles once and checks every public sample case; Submit checks samples and judge cases together. SQL/design problems without a normal method signature use a simple `solve(input: string)` adapter that accepts the full JSON fixture and returns raw JSON.

The local judge enforces per-test timeout/output caps and normalizes line endings and trailing whitespace. Hidden case inputs and expected outputs remain public in the repository pack and are not shown in result details.

Each submission earns `floor(problem points × passed cases / total cases)`; a user’s best score per problem contributes to their selected sheet score or overall total across sheets. Higher scores rank first; ties go to the lower sum of saved active elapsed time. Sheet standings read attempts for that sheet. Overall standings query attempts in bounded batches of visible sheet IDs, then fetch public profiles in bounded batches; React Query caches results to limit repeat reads. No cloud-maintained aggregate is used.

A marathon covers the problems on one sheet, including copies solved on other company sheets. Problems whose server-set `solvedAt` falls inside its dates decide the rank, with ties going to the earlier last solve. Problems solved before it are shown separately, as in `3 + 2`. The badge goes to the student with the most solves during the marathon and to everyone who has finished the whole sheet by the end, counting earlier solves. After a marathon ends, **Admin → Publish standings** saves its badges; until then each client works them out from attempts.

Firestore Rules bind the reported score to the submitted pass ratio, but cannot prove that the client-reported elapsed time or local result is honest.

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

The Rules tests create their own users, attempts and submissions inside the isolated demo project; no seed data is required. Company sheet, problem and judge test content comes from the repository catalog, so it is not written to the emulator.

pnpm test:firebase starts an isolated emulator, runs the Rules suite, then stops the emulator. It is suitable for CI and does not preserve the data after it exits.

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

GitHub Actions runs frontend checks, Rust checks, and Firestore Emulator Rules checks on pushes to main, pull requests, and manual dispatch. The emulator job uses a demo project and Java; no production Firebase credentials or deployments are required.

## 17. Building the Tauri application

With dependencies and .env.local configured:

    pnpm tauri:build

This runs the production TypeScript/Vite build and Tauri bundler. Bundled app and installer artifacts are written under src-tauri/target/release/bundle/. The frontend build alone is pnpm build.

## 18. Creating a Windows installer

Build on Windows using the MSVC Rust target, Microsoft C++ Build Tools, and WebView2 prerequisites described above:

    pnpm install --frozen-lockfile
    pnpm tauri:build

The current Tauri configuration requests all supported bundle targets. Windows installers appear under src-tauri/target/release/bundle/msi/ and src-tauri/target/release/bundle/nsis/ when the corresponding bundlers complete. The v0.7.1 WiX/MSI package uses the numeric Windows installer version 0.7.1.0. MSI requires VBScript enabled on Windows. Release binaries are unsigned unless a signing identity and signing process are configured; this repository does not contain signing credentials.

The release workflow publishes Windows x64 installers and Linux x64 packages through the GitHub release workflow. It retains the function-style company problem execution introduced in v0.3.0 for Python, JavaScript, Java, C++, and Rust, along with local runner limits for test counts, input size, output size, and execution time. Release builds receive the existing Firebase web configuration through GitHub Actions secrets; those values are embedded in the client bundle and are not Firebase Admin credentials.

## 19. Role management

- **Guest:** verified KIIT account that is not an IoT Lab member.
- **Member:** IoT Lab member.
- **Admin:** administrator.

Guest and member users have identical company-sheet solving permissions. Company sheets, problems and judge tests come from the repository catalog, so the admin area manages users and roles only. A role change is a direct, rule-checked update performed by an existing admin and saved with the public profile in an atomic write. The interface asks for explicit confirmation before granting/removing admin access and blocks obvious self-demotion. Rules remain the actual authorization boundary.

## 20. Security limitations

There is no trusted server or cloud judge. Local programs run under the current desktop user’s operating-system permissions; the runner limits inputs, outputs, compilation/execution duration, concurrency, and ordinary child-process trees, but does not isolate filesystem/network access or enforce memory limits. Do not run code you do not trust.

Judge tests are readable by an eligible client because local judging needs them. Users can inspect or alter local data, modify application code, and submit manipulated results. Firestore Rules can validate identity, ownership, field shapes, immutable fields, and atomic write relationships, but cannot prove code execution or enforce an honest score. Admin quorum and resistance to all quota abuse also cannot be guaranteed on Spark without a trusted backend. Read [SECURITY.md](SECURITY.md) before using this application for high-stakes competition decisions.
