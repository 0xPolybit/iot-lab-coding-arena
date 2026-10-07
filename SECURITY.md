# Security model and local judging limits

This application uses Firebase Authentication and Cloud Firestore client SDKs on the Firebase Spark plan. It has no trusted server judge, Firebase Admin SDK, Cloud Functions, custom claims, or paid backend.

## Local execution

Code runs on the student's own computer through Tauri's narrowly scoped Rust runner. It is not a secure remote sandbox: submitted programs run with the local user's operating-system permissions, and this project does not isolate filesystem or network access or enforce memory limits.

## Judge data and results

When a verified KIIT user submits code for a published question, the app reads that question's `judgeTests` from Firestore and executes them locally. The normal UI does not render judge inputs, expected outputs, or individual case output. These tests are not cryptographically hidden: a technically sophisticated user can inspect the client, Firestore requests, local process, or app memory and extract or modify the test data and local judge.

The client also reports its own result to Firestore. Rules validate ownership, field shape, immutable attempt identity, timestamp handling, and that a submission and its attempt transition are linked in one atomic write. Rules cannot prove that the submitted source was executed or that a reported result is truthful. A modified client can forge a local status or test outcome. Local submissions are therefore progress feedback only; they are not authoritative scores, prizes, or leaderboard proof.

For these reasons, do not put confidential assessment material in `judgeTests` and do not use local results as the sole basis for high-stakes ranking. A trusted remote judge would require a trusted backend, which is outside the Spark-only constraints of this project.

## Administrator role management

Roles live in `users/{uid}.role`; there are no custom claims or server-side role service. Firestore Rules read the requesting account's current role from its user document. Only a verified KIIT account whose current Firestore role is `admin` can change another account's role. Normal profile updates cannot alter a role, and the current administrator cannot demote their own account through the role-management path.

Each administrator role change must update `users/{uid}`, synchronize `publicProfiles/{uid}`, and create one `auditLogs/{logId}` record in the same atomic Firestore transaction. The user document stores the audit ID so Rules can use `getAfter()` to verify that the append-only record matches the target UID/email, old and new roles, authenticated performer, and server request time. This prevents an admin role update from being committed without its corresponding audit record through direct client SDK calls. Audit records are readable only by administrators.

The Admin → Users interface requires an explicit second confirmation to grant admin or remove admin access, and disables role controls on the current administrator's own row. It warns that Spark-only Firestore Rules cannot securely guarantee that at least one administrator remains: Rules cannot perform a trusted global count of administrator profiles, and another admin can still remove the final peer admin. Do not treat this client-only design as a last-admin lock or a substitute for an independently managed recovery process.

The Users panel does not show solved totals. Without a trusted aggregate, calculating them would require additional reads across attempts for each listed account and would still use client-reported local judging data.

## Competition timer and records

An attempt document ID is derived from the signed-in UID, week ID, and question ID. Firestore rules reject an alternate attempt ID for the same identity and prevent changing the attempt owner, week, question, or `startedAt`. The app periodically writes a server-timestamp heartbeat to estimate local clock drift; it never changes `startedAt`. Closing or restarting the app does not pause or reset elapsed time.

Submissions are append-only and owner-scoped. A transaction writes each submission together with its attempt update. Repeated accepted submissions keep the original `solvedAt` and do not increment the attempt's solve state again. These constraints protect record consistency, not the truth of a local judge result.

## Weekly leaderboard visibility

The leaderboard is calculated in the desktop client from attempt documents for the selected published or archived week. Verified KIIT users can query those week-scoped attempts (up to 500 documents per request) so each client can derive standings without Cloud Functions or a paid backend. The records expose UIDs, question IDs, language, status, timestamps, and failed-submission counts. `publicProfiles/{uid}` exposes only a display name, avatar URL, and role; it does not contain an email. Private `users/{uid}` documents remain owner/admin-readable.

The calculation ranks by solved questions, lower summed solve-time-plus-retry-penalty, then earlier final solve time. Those inputs ultimately come from clients running local judges. A modified client can forge an accepted attempt or manipulate timestamps and failed-submission counts, so these rankings are not tamper-proof or authoritative contest results. TanStack Query caches standings for one minute; refreshing or changing weeks causes a new paged read of that week's attempts and participant profiles.
