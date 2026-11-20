# Firebase and Firestore

The Firebase Web App config remains in the ignored local `.env.local`; use `.env.example` only as a list of variable names. The existing Firebase project alias is in `.firebaserc`.

Firestore paths, converters, query services, admin writes, and rules are documented in the root README. Roles are stored on `users/{uid}`. On first setup, the verified Google account `24052392@kiit.ac.in` gets a one-time in-app initialization screen; a client transaction promotes its guest profile, writes `system/bootstrap`, and updates the public profile atomically. Security Rules lock the marker permanently and disallow a second bootstrap. Later role assignments use Admin → Users: a direct, rule-checked profile update that changes only the role and keeps the public profile in step, with no audit collection. Existing profile documents from the earlier schema are normalized on the owner's next sign-in, with their inline role preserved if present. If the deployed database already has assignments only in the old `userRoles/{uid}` collection, copy each required `member` or `admin` role into `users/{uid}.role` in the Firebase console before switching to these rules. The new client does not read or write the legacy collection.

Run the rules tests with `pnpm test:rules`. The emulator uses a `demo-` project ID so test requests cannot reach the configured Firebase project. Deploy only the reviewed rules and indexes with `firebase deploy --only firestore:rules,firestore:indexes`.

This app uses only Firebase Authentication, Firestore, and Firestore Security Rules on Firebase Spark. Do not add Cloud Functions, custom claims, Admin SDK access, or paid server dependencies.
