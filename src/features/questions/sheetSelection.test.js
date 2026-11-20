import assert from "node:assert/strict";
import test from "node:test";
import { selectFeaturedSheet } from "./sheetSelection.js";

function sheet(id, company, title = `${company} questions`, status = "published") {
  return { id, company, title, status };
}

test("selects the first sheet by company, then title", () => {
  const sheets = [
    sheet("meta", "Meta", "Meta Interview Questions"),
    sheet("google-b", "Google", "Google Set B"),
    sheet("google-a", "Google", "Google Set A"),
    sheet("nvidia", "NVIDIA", "NVIDIA Interview Questions"),
  ];

  assert.equal(selectFeaturedSheet(sheets)?.id, "google-a");
});

test("ignores archived sheets while a published sheet exists", () => {
  const sheets = [
    sheet("archived", "Activision", "Archived set", "archived"),
    sheet("published", "Riot Games", "Live set", "published"),
  ];

  assert.equal(selectFeaturedSheet(sheets)?.id, "published");
});

test("falls back to the archived sheets when every sheet is archived", () => {
  const sheets = [
    sheet("z", "Riot Games", "Zeta set", "archived"),
    sheet("a", "Activision", "Alpha set", "archived"),
  ];

  assert.equal(selectFeaturedSheet(sheets)?.id, "a");
});

test("uses the sheet id to break a company and title tie", () => {
  const sheets = [sheet("z-set", "Google", "Same title"), sheet("a-set", "Google", "Same title")];

  assert.equal(selectFeaturedSheet(sheets)?.id, "a-set");
});

test("returns null for an empty sheet list", () => {
  assert.equal(selectFeaturedSheet([]), null);
});
