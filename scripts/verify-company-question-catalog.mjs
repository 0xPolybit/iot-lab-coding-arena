import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const catalogPath = fileURLToPath(
  new URL("../src/data/companyQuestionPacks.json", import.meta.url),
);
const versionPath = fileURLToPath(
  new URL("../src/data/companyQuestionCatalogVersion.json", import.meta.url),
);
const rulesPath = fileURLToPath(new URL("../firestore.rules", import.meta.url));
const [catalogSource, versionSource, rules] = await Promise.all([
  readFile(catalogPath, "utf8"),
  readFile(versionPath, "utf8"),
  readFile(rulesPath, "utf8"),
]);

const catalog = JSON.parse(catalogSource);
const manifest = JSON.parse(versionSource);
if (!Array.isArray(catalog) || catalog.length === 0) {
  throw new Error("The pinned company catalog must contain at least one sheet.");
}

const version = createHash("sha256").update(JSON.stringify(catalog)).digest("hex");
if (manifest.version !== version) {
  throw new Error("The company catalog manifest does not match companyQuestionPacks.json.");
}
if (!rules.includes(`// Catalog SHA-256: ${version}`)) {
  throw new Error("Firestore Rules were not generated from this company catalog snapshot.");
}

const sheetIds = new Set();
for (const pack of catalog) {
  if (!pack || typeof pack.id !== "string" || sheetIds.has(pack.id)) {
    throw new Error("The company catalog contains a missing or duplicate sheet ID.");
  }
  sheetIds.add(pack.id);
  const questionIds = new Set();
  for (const question of pack.questions ?? []) {
    if (
      !question ||
      typeof question.id !== "string" ||
      !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(question.id) ||
      questionIds.has(question.id) ||
      question.slug !== question.id ||
      !["easy", "medium", "hard"].includes(question.difficulty) ||
      question.points !== { easy: 10, medium: 30, hard: 50 }[question.difficulty]
    ) {
      throw new Error(`The company catalog contains an invalid question in ${pack.id}.`);
    }
    questionIds.add(question.id);
  }
}

console.log(`Verified ${catalog.length} company sheets at catalog ${version}.`);
