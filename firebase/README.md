# Firebase role setup

The app reads role assignments from `userRoles/{uid}`. A missing document means `guest`. To assign a member or administrator, create the document in the Firestore console with fields `uid` (the Firebase Auth UID) and `role` (`member` or `admin`). A developer must create the first administrator record in the console; clients cannot create or edit role records until an administrator already exists.

Firestore rules allow only verified `@kiit.ac.in` accounts. Questions and weeks must have `published: true` to be visible to students. Test cases remain admin-only; local judging must use test cases explicitly supplied to the local runner. Leaderboard entries are admin-managed because a Spark-only client cannot authoritatively verify scores.

The rules and composite indexes are configured at the repository root and are referenced by `firebase.json`. No Cloud Functions, service accounts, custom claims, or paid Firebase services are used.
