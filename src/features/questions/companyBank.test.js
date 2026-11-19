import assert from "node:assert/strict";
import test from "node:test";
import {
  buildCompanyGroups,
  chooseCompanySheet,
  companyPath,
  filterCompanyGroups,
  problemCountForGroup,
  problemLabel,
  resolveCompanyPage,
  sheetCompanyPath,
  slugifyCompany,
} from "./companyBank.js";

function sheet(id, company, title = `${company} questions`, extra = {}) {
  return { id, company, title, companyLogoUrl: null, status: "published", ...extra };
}

test("slugs are lower-case, hyphen-separated and keep Unicode letters", () => {
  assert.equal(slugifyCompany("Google"), "google");
  assert.equal(slugifyCompany("  Riot   Games!  "), "riot-games");
  assert.equal(slugifyCompany("Société Générale"), "société-générale");
  assert.equal(slugifyCompany("Société"), "société");
  assert.equal(slugifyCompany("C++"), "c");
  assert.equal(slugifyCompany("&&&"), "");
});

test("sheets for one company are grouped whatever the case or spacing", () => {
  const groups = buildCompanyGroups([
    sheet("g-1", "Google", "Google Set A"),
    sheet("g-2", "  google ", "Google Set B"),
    sheet("a-1", "Activision"),
  ]);

  assert.deepEqual(
    groups.map((group) => group.company),
    ["Activision", "Google"],
  );
  assert.deepEqual(
    groups[1].sheets.map((item) => item.id),
    ["g-1", "g-2"],
  );
});

test("company names are trimmed and an empty name is labelled as unnamed", () => {
  const groups = buildCompanyGroups([sheet("r", "  Riot Games  "), sheet("x", "   ")]);

  assert.deepEqual(
    groups.map((group) => [group.company, group.slug]),
    [
      ["Riot Games", "riot-games"],
      ["Unnamed company", "unnamed-company"],
    ],
  );
});

test("companies are ordered alphabetically", () => {
  const groups = buildCompanyGroups([
    sheet("r", "riot games"),
    sheet("a", "Activision"),
    sheet("g", "Google"),
    sheet("b", "bytedance"),
  ]);

  assert.deepEqual(
    groups.map((group) => group.company),
    ["Activision", "bytedance", "Google", "riot games"],
  );
});

test("colliding slugs get numbered suffixes in alphabetical order", () => {
  const groups = buildCompanyGroups([sheet("x", "Acme?"), sheet("y", "Acme"), sheet("z", "acme!")]);

  assert.deepEqual(
    groups.map((group) => [group.company, group.slug]),
    [
      ["Acme", "acme"],
      ["acme!", "acme-2"],
      ["Acme?", "acme-3"],
    ],
  );
});

test("a company without a usable slug falls back to its first sheet id", () => {
  const [group] = buildCompanyGroups([sheet("symbol-set", "&&&")]);

  assert.equal(group.slug, "symbol-set");
});

test("the logo is the first sheet logo that exists, and a company is archived only when all its sheets are", () => {
  const groups = buildCompanyGroups([
    sheet("b", "Google", "B set", {
      companyLogoUrl: "https://example.test/b.png",
      status: "archived",
    }),
    sheet("a", "Google", "A set", { companyLogoUrl: null }),
    sheet("c", "Activision", "Only set", { status: "archived" }),
  ]);
  const google = groups.find((group) => group.company === "Google");
  const activision = groups.find((group) => group.company === "Activision");

  assert.equal(google.logoUrl, "https://example.test/b.png");
  assert.equal(google.archived, false);
  assert.equal(activision.logoUrl, null);
  assert.equal(activision.archived, true);
});

test("a company page shows the requested sheet, otherwise the featured one", () => {
  const [group] = buildCompanyGroups([
    sheet("old", "Google", "Archive set", { status: "archived" }),
    sheet("live-2", "Google", "Zeta set"),
    sheet("live-1", "Google", "Alpha set"),
  ]);

  assert.equal(chooseCompanySheet(group, "old").id, "old");
  assert.equal(chooseCompanySheet(group, "missing").id, "live-1");
  assert.equal(chooseCompanySheet(group, undefined).id, "live-1");
});

test("a known company page resolves to itself with the requested sheet", () => {
  const groups = buildCompanyGroups([sheet("g-1", "Google"), sheet("a-1", "Activision")]);
  const resolved = resolveCompanyPage({ groups, slug: "google", sheetId: "g-1" });

  assert.equal(resolved.status, "found");
  assert.equal(resolved.group.company, "Google");
  assert.equal(resolved.sheet.id, "g-1");
});

test("a sheet requested under another company redirects to its own company page", () => {
  const groups = buildCompanyGroups([sheet("g-1", "Google"), sheet("a-1", "Activision")]);

  assert.deepEqual(resolveCompanyPage({ groups, slug: "google", sheetId: "a-1" }), {
    status: "redirect",
    to: "/questions/activision?sheet=a-1",
  });
  assert.deepEqual(resolveCompanyPage({ groups, slug: "retired", sheetId: "a-1" }), {
    status: "redirect",
    to: "/questions/activision?sheet=a-1",
  });
});

test("an unknown company with no matching sheet is unknown", () => {
  const groups = buildCompanyGroups([sheet("g-1", "Google")]);

  assert.deepEqual(resolveCompanyPage({ groups, slug: "nope", sheetId: null }), {
    status: "unknown",
  });
});

test("a stale sheet id on a known company falls back to the featured sheet without redirecting", () => {
  const groups = buildCompanyGroups([sheet("g-1", "Google")]);
  const resolved = resolveCompanyPage({ groups, slug: "google", sheetId: "deleted" });

  assert.equal(resolved.status, "found");
  assert.equal(resolved.sheet.id, "g-1");
});

test("old ?sheet links resolve to the company route for that sheet", () => {
  const groups = buildCompanyGroups([
    sheet("company-google", "Google"),
    sheet("company-riot-games", "Riot Games"),
  ]);

  assert.equal(
    sheetCompanyPath(groups, "company-riot-games"),
    "/questions/riot-games?sheet=company-riot-games",
  );
  assert.equal(sheetCompanyPath(groups, "missing"), null);
  assert.equal(sheetCompanyPath(groups, null), null);
});

test("company paths encode the slug and the sheet id", () => {
  assert.equal(companyPath("google"), "/questions/google");
  assert.equal(companyPath("société", "a b"), "/questions/soci%C3%A9t%C3%A9?sheet=a%20b");
});

test("search matches company names and sheet titles, ignoring case and surrounding spaces", () => {
  const groups = buildCompanyGroups([
    sheet("g", "Google", "Thirty Days"),
    sheet("a", "Activision", "Arena set"),
    sheet("r", "Riot Games"),
  ]);

  assert.deepEqual(
    filterCompanyGroups(groups, "").map((group) => group.company),
    ["Activision", "Google", "Riot Games"],
  );
  assert.deepEqual(
    filterCompanyGroups(groups, "  GOOGLE ").map((group) => group.company),
    ["Google"],
  );
  assert.deepEqual(
    filterCompanyGroups(groups, "arena").map((group) => group.company),
    ["Activision"],
  );
  assert.deepEqual(filterCompanyGroups(groups, "nothing"), []);
});

test("problem labels are singular for one, plural otherwise, and a dash while the count is pending", () => {
  assert.equal(problemLabel(null), "— problems");
  assert.equal(problemLabel(undefined), "— problems");
  assert.equal(problemLabel(0), "0 problems");
  assert.equal(problemLabel(1), "1 problem");
  assert.equal(problemLabel(154), "154 problems");
});

test("a company's problem count adds up its sheets and stays unknown until every sheet count is known", () => {
  const [group] = buildCompanyGroups([
    sheet("set-a", "Google", "Set A"),
    sheet("set-b", "Google", "Set B"),
    sheet("set-c", "Google", "Set C"),
  ]);
  const counts = { "set-a": 4, "set-b": 0, "set-c": 1 };

  assert.equal(
    problemCountForGroup(group, (sheetId) => counts[sheetId]),
    5,
  );
  assert.equal(
    problemCountForGroup(group, (sheetId) => (sheetId === "set-b" ? undefined : counts[sheetId])),
    null,
  );
  assert.equal(
    problemCountForGroup(group, () => undefined),
    null,
  );
});
