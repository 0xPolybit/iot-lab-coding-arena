# Firestore rules tests

Run `pnpm test:rules` to start the Firestore Emulator with an isolated `demo-` project and
execute the authorization tests. The emulator loads the root `firestore.rules` file from
`firebase.json`. No production Firebase project, login, paid service, or server SDK is used.
