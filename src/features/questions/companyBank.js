import { selectFeaturedSheet } from "./sheetSelection.js";

// Pure helpers for the questions bank: sheets are grouped by company and each company gets a URL
// slug. Nothing here reads Firestore or the router.

const UNNAMED_COMPANY = "Unnamed company";

function text(value) {
  return String(value ?? "").trim();
}

function compareText(left, right) {
  return left.localeCompare(right, "en", { sensitivity: "base" });
}

function bySheetOrder(left, right) {
  return (
    compareText(text(left.title), text(right.title)) ||
    compareText(String(left.id), String(right.id))
  );
}

/** Grouping key: the trimmed company name, compared case-insensitively. */
function companyKey(company) {
  return text(company).toLowerCase();
}

/**
 * URL slug: lower case, with each run of characters that are not letters, combining marks or
 * digits replaced by one hyphen. Unicode letters are kept, so "Société Générale" becomes
 * "société-générale".
 */
export function slugifyCompany(value) {
  return text(value)
    .normalize("NFC")
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Groups sheets by company. Companies are ordered alphabetically, and each slug is unique: the
 * first company keeps the base slug and later collisions get -2, -3 and so on.
 */
export function buildCompanyGroups(sheets) {
  const buckets = new Map();
  for (const sheet of sheets) {
    const key = companyKey(sheet.company);
    const bucket = buckets.get(key);
    if (bucket) bucket.push(sheet);
    else buckets.set(key, [sheet]);
  }

  const drafts = [...buckets].map(([key, members]) => {
    const ordered = [...members].sort(bySheetOrder);
    const company = text(ordered[0].company) || UNNAMED_COMPANY;
    return {
      key,
      company,
      baseSlug: slugifyCompany(company) || String(ordered[0].id),
      logoUrl: ordered.find((sheet) => sheet.companyLogoUrl)?.companyLogoUrl ?? null,
      sheets: ordered,
      archived: ordered.every((sheet) => sheet.status === "archived"),
    };
  });

  drafts.sort(
    (left, right) =>
      compareText(left.company, right.company) ||
      (left.key < right.key ? -1 : left.key > right.key ? 1 : 0),
  );

  const taken = new Set();
  return drafts.map((draft) => {
    let slug = draft.baseSlug;
    for (let suffix = 2; taken.has(slug); suffix += 1) slug = `${draft.baseSlug}-${suffix}`;
    taken.add(slug);
    return {
      slug,
      company: draft.company,
      logoUrl: draft.logoUrl,
      sheets: draft.sheets,
      archived: draft.archived,
    };
  });
}

/** Path of a company page, optionally selecting one of its sheets with ?sheet=. */
export function companyPath(slug, sheetId) {
  const base = `/questions/${encodeURIComponent(slug)}`;
  return sheetId ? `${base}?sheet=${encodeURIComponent(sheetId)}` : base;
}

/** Finds the group and sheet for a sheet id, or null when no company in the bank has it. */
export function findSheetLocation(groups, sheetId) {
  if (!sheetId) return null;
  for (const group of groups) {
    const sheet = group.sheets.find((entry) => entry.id === sheetId);
    if (sheet) return { group, sheet };
  }
  return null;
}

/** The sheet a company page shows: the requested one when it belongs to the company, else the featured one. */
export function chooseCompanySheet(group, sheetId) {
  return group.sheets.find((sheet) => sheet.id === sheetId) ?? selectFeaturedSheet(group.sheets);
}

/**
 * Resolves a company page's slug and optional ?sheet= against the bank. A sheet that belongs to a
 * different company redirects to that company's page, so every sheet has one canonical URL.
 */
export function resolveCompanyPage({ groups, slug, sheetId }) {
  const group = groups.find((entry) => entry.slug === slug);
  const requested = findSheetLocation(groups, sheetId);
  if (!group) {
    return requested
      ? { status: "redirect", to: companyPath(requested.group.slug, requested.sheet.id) }
      : { status: "unknown" };
  }
  if (requested && requested.group !== group) {
    return { status: "redirect", to: companyPath(requested.group.slug, requested.sheet.id) };
  }
  return { status: "found", group, sheet: chooseCompanySheet(group, sheetId) };
}

/** Company page path for a sheet id (used by old /questions?sheet= links), or null if unknown. */
export function sheetCompanyPath(groups, sheetId) {
  const location = findSheetLocation(groups, sheetId);
  return location ? companyPath(location.group.slug, location.sheet.id) : null;
}

/** Keeps the companies whose name or any sheet title contains the query, ignoring case. */
export function filterCompanyGroups(groups, query) {
  const needle = text(query).toLocaleLowerCase();
  if (!needle) return groups;
  return groups.filter((group) =>
    [group.company, ...group.sheets.map((sheet) => text(sheet.title))].some((value) =>
      value.toLocaleLowerCase().includes(needle),
    ),
  );
}

/** Caption for a problem count. A null or undefined count is still loading, so it shows a dash. */
export function problemLabel(count) {
  if (count === null || count === undefined) return "— problems";
  return count === 1 ? "1 problem" : `${count} problems`;
}

/**
 * Total problems across a company's sheets. countOf(sheetId) returns a sheet's count, or undefined
 * while it is unknown; the total is null until every sheet's count is known.
 */
export function problemCountForGroup(group, countOf) {
  let total = 0;
  for (const sheet of group.sheets) {
    const count = countOf(sheet.id);
    if (!Number.isFinite(count)) return null;
    total += count;
  }
  return total;
}
