import assert from "node:assert/strict";
import test from "node:test";
import {
  describeSheetScope,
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

test("describes the heading, detail and badge for each scope", () => {
  assert.deepEqual(describeSheetScope({ kind: "all", sheetIds: ids }, sheets), {
    heading: "Overall",
    detail: "Across all company sheets",
    context: "All companies",
    badge: "Overall",
  });
  assert.deepEqual(describeSheetScope({ kind: "single", sheetId: "meta" }, sheets), {
    heading: "Meta · Meta Interview Questions",
    detail: "Company sheet standings",
    context: "Meta",
    badge: "Company sheet",
  });
  assert.deepEqual(describeSheetScope({ kind: "some", sheetIds: ["meta", "nvidia"] }, sheets), {
    heading: "2 sheets",
    detail: "Across the selected company sheets",
    context: "2 of 3 sheets",
    badge: "Selected sheets",
  });
  assert.deepEqual(describeSheetScope({ kind: "empty" }, sheets), {
    heading: "No sheets selected",
    detail: "Choose at least one company sheet to see standings.",
    context: "0 of 3 sheets",
    badge: "No selection",
  });
});

test("labels the picker trigger for each scope", () => {
  assert.equal(sheetScopeLabel({ kind: "all", sheetIds: ids }, sheets), "Overall · all 3 sheets");
  assert.equal(
    sheetScopeLabel({ kind: "all", sheetIds: ["solo"] }, [
      { id: "solo", company: "Amazon", title: "Amazon Interview Questions" },
    ]),
    "Overall · all 1 sheet",
  );
  assert.equal(
    sheetScopeLabel({ kind: "single", sheetId: "meta" }, sheets),
    "Meta · Meta Interview Questions",
  );
  assert.equal(
    sheetScopeLabel({ kind: "some", sheetIds: ["meta", "nvidia"] }, sheets),
    "2 of 3 sheets",
  );
  assert.equal(sheetScopeLabel({ kind: "empty" }, sheets), "No sheets selected");
});
