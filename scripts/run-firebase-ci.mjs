import { spawnSync } from "node:child_process";

const tasks = [
  ["Firestore Security Rules tests", ["--test", "firebase/tests/firestore.rules.test.js"]],
  ["development seed verification", ["scripts/seed-emulator.mjs"]],
];

for (const [label, args] of tasks) {
  console.log(`\n> ${label}`);
  const result = spawnSync(process.execPath, args, { stdio: "inherit", env: process.env });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}
