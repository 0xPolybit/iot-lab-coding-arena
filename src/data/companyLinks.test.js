import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { companyLinkGroups, linkedSheetIds } from "./companyLinks.js";

const read = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
const sheetIds = read("./companyQuestionPacks.json").map((pack) => pack.id);
const allowedUrls = read("../../src-tauri/capabilities/default.json")
  .permissions.find((permission) => permission.identifier === "opener:allow-open-url")
  .allow.map(({ url }) => url);

test("every catalog sheet has roadmap links and one or two hiring links", () => {
  assert.deepEqual(linkedSheetIds.toSorted(), sheetIds.toSorted());
  for (const sheetId of sheetIds) {
    const [roadmaps, hiring] = companyLinkGroups(sheetId);
    assert.ok(roadmaps.links.length >= 2 && roadmaps.links.length <= 3, sheetId);
    assert.ok(hiring.links.length >= 1 && hiring.links.length <= 2, sheetId);
    for (const link of [...roadmaps.links, ...hiring.links]) {
      assert.ok(link.title, `${sheetId} has an untitled link to ${link.url}`);
    }
  }
});

test("the desktop app is allowed to open every link", () => {
  for (const { url } of sheetIds.flatMap(companyLinkGroups).flatMap((group) => group.links)) {
    assert.ok(
      allowedUrls.some((allowed) =>
        allowed.endsWith("*") ? url.startsWith(allowed.slice(0, -1)) : url === allowed,
      ),
      `${url} is missing from src-tauri/capabilities/default.json`,
    );
  }
});

test("a sheet without links has no groups", () => {
  assert.deepEqual(companyLinkGroups("company-unknown"), []);
});
