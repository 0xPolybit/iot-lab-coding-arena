import assert from "node:assert/strict";
import test from "node:test";
import {
  keepSelectedSheets,
  sheetScopeLabel,
  sheetSelectionScope,
  toggleSheetSelection,
} from "./sheetSelection.ts";

const sheets = [
  { id: "google-a", company: "Google", title: "Google Set A" },
  { id: "meta", company: "Meta", title: "Meta Interview Questions" },
  { id: "nvidia", company: "NVIDIA", title: "NVIDIA Interview Questions" },
];
const ids = sheets.map((sheet) => sheet.id);

test("keeps only the selected sheets that still exist, in catalogue order", () => {
  assert.deepEqual(keepSelectedSheets(ids, ["nvidia", "google-a"]), ["google-a", "nvidia"]);
  assert.deepEqual(keepSelectedSheets(["meta", "nvidia"], ["google-a", "nvidia"]), ["nvidia"]);
  assert.deepEqual(keepSelectedSheets(ids, []), []);
});

test("toggling adds or removes one sheet and keeps catalogue order", () => {
  assert.deepEqual(toggleSheetSelection(ids, ["nvidia"], "google-a"), ["google-a", "nvidia"]);
  assert.deepEqual(toggleSheetSelection(ids, ids, "meta"), ["google-a", "nvidia"]);
  assert.deepEqual(toggleSheetSelection(ids, [], "nvidia"), ["nvidia"]);
});

test("maps the selection onto one standings query", () => {
  assert.deepEqual(sheetSelectionScope(ids, []), { kind: "empty" });
  assert.deepEqual(sheetSelectionScope([], []), { kind: "empty" });
  assert.deepEqual(sheetSelectionScope(ids, ["nvidia", "meta", "google-a"]), {
    kind: "all",
    sheetIds: ids,
  });
  assert.deepEqual(sheetSelectionScope(["solo"], ["solo"]), { kind: "all", sheetIds: ["solo"] });
  assert.deepEqual(sheetSelectionScope(ids, ["meta", "gone"]), { kind: "single", sheetId: "meta" });
  assert.deepEqual(sheetSelectionScope(ids, ["nvidia", "meta"]), {
    kind: "some",
    sheetIds: ["meta", "nvidia"],
  });
});

test("labels each scope", () => {
  assert.equal(sheetScopeLabel({ kind: "all", sheetIds: ids }, sheets), "All sheets");
  assert.equal(
    sheetScopeLabel({ kind: "single", sheetId: "meta" }, sheets),
    "Meta Interview Questions",
  );
  assert.equal(sheetScopeLabel({ kind: "single", sheetId: "gone" }, sheets), "Company sheet");
  assert.equal(
    sheetScopeLabel({ kind: "some", sheetIds: ["meta", "nvidia"] }, sheets),
    "2 of 3 sheets",
  );
  assert.equal(sheetScopeLabel({ kind: "empty" }, sheets), "No sheets selected");
});
