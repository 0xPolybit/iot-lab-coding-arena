# Firebase and Firestore

The Firebase Web App config remains in the ignored local `.env.local`; use `.env.example` only as a list of variable names. The existing Firebase project alias is in `.firebaserc`.

Firestore paths, converters, query services, admin writes, and rules are documented in the root README. Roles are stored on `users/{uid}`. On first setup, the verified Google account `24052392@kiit.ac.in` gets a one-time in-app initialization screen; a client transaction promotes its guest profile, writes `system/bootstrap`, and updates the public profile atomically. Security Rules lock the marker permanently and disallow a second bootstrap. Later role assignments use Admin → Users: a direct, rule-checked profile update that changes only the role and keeps the public profile in step, with no audit collection. Existing profile documents from the earlier schema are normalized on the owner's next sign-in, with their inline role preserved if present. If the deployed database already has assignments only in the old `userRoles/{uid}` collection, copy each required `member` or `admin` role into `users/{uid}.role` in the Firebase console before switching to these rules. The new client does not read or write the legacy collection.

Run the rules tests with `pnpm test:rules`. The emulator uses a `demo-` project ID so test requests cannot reach the configured Firebase project. Deploy only the reviewed rules and indexes with `firebase deploy --only firestore:rules,firestore:indexes`.

This app uses only Firebase Authentication, Firestore, and Firestore Security Rules on Firebase Spark. Do not add Cloud Functions, custom claims, Admin SDK access, or paid server dependencies.

## Company catalog and Firestore Rules release order

The editor, examples, judge fixtures, duplicate-question mapping, and accepted question pairs in
Firestore Rules use one checked-in snapshot: `src/data/companyQuestionPacks.json`. The app never
fetches the catalog from GitHub at runtime. `pnpm generate:company-packs` builds that snapshot,
`src/data/companyQuestionCatalogVersion.json`, and the exact sheet/question allowlist in
`firestore.rules` from the repository's `questions/` fixtures. `pnpm verify:catalog` checks that all
three artifacts carry the same SHA-256 catalog version and that sheet/question IDs are valid and
unique.

For a catalog change, generate and review the JSON, version manifest, and Rules together in one
commit. Run the catalog, unit, and Firestore emulator checks. Deploy `firestore.rules` from that
commit and wait for the deployment to finish before publishing a desktop release built from the
same commit. Do not publish an app with a newer bundled catalog while the deployed Rules still
describe an older catalog. Rules validate exact sheet/question pairs, so a remote-only question or
a retired question cannot create or update an attempt or submission once the new Rules are active.

Retired attempt and submission documents remain in Firestore for historical records. Existing
owners can still read their historical attempts, but cannot update them or submit more results for
retired questions. The leaderboard publisher filters those records against the pinned catalog, so
they do not appear as standings. No historical backend records are deleted.
