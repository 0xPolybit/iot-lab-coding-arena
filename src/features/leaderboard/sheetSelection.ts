import type { CompanySheet } from "../../types/models";

/** The standings query that a sheet selection maps to. */
export type SheetScope =
  | { kind: "empty" }
  | { kind: "all"; sheetIds: string[] }
  | { kind: "single"; sheetId: string }
  | { kind: "some"; sheetIds: string[] };

export interface SheetScopeCopy {
  /** Panel heading. For an empty selection, the empty state's title. */
  heading: string;
  /** Line under the heading. For an empty selection, the empty state's description. */
  detail: string;
  /** Label beside the context badge. */
  context: string;
  /** Text of the context badge. */
  badge: string;
}

/** Keeps the selected IDs that are still in the catalogue, in catalogue order. */
export function keepSelectedSheets(
  catalogueIds: readonly string[],
  selectedIds: readonly string[],
): string[] {
  const selected = new Set(selectedIds);
  return catalogueIds.filter((id) => selected.has(id));
}

/** Flips one sheet in or out of the selection and keeps catalogue order. */
export function toggleSheetSelection(
  catalogueIds: readonly string[],
  selectedIds: readonly string[],
  sheetId: string,
): string[] {
  const selected = new Set(selectedIds);
  if (selected.has(sheetId)) selected.delete(sheetId);
  else selected.add(sheetId);
  return keepSelectedSheets(catalogueIds, [...selected]);
}

/**
 * Maps a selection onto one standings query: nothing, every sheet, one sheet, or a subset.
 * Unknown IDs are ignored. A subset's IDs are sorted so it always shares one cache entry.
 */
export function sheetSelectionScope(
  catalogueIds: readonly string[],
  selectedIds: readonly string[],
): SheetScope {
  const selected = keepSelectedSheets(catalogueIds, selectedIds);
  if (selected.length === 0) return { kind: "empty" };
  if (selected.length === catalogueIds.length) return { kind: "all", sheetIds: [...catalogueIds] };
  if (selected.length === 1) return { kind: "single", sheetId: selected[0] };
  return { kind: "some", sheetIds: [...selected].sort() };
}

/** Heading, detail and badge copy for a scope. `sheets` is the full catalogue. */
export function describeSheetScope(
  scope: SheetScope,
  sheets: readonly Pick<CompanySheet, "id" | "company" | "title">[],
): SheetScopeCopy {
  switch (scope.kind) {
    case "empty":
      return {
        heading: "No sheets selected",
        detail: "Choose at least one company sheet to see standings.",
        context: `0 of ${sheets.length} sheets`,
        badge: "No selection",
      };
    case "all":
      return {
        heading: "Overall",
        detail: "Across all company sheets",
        context: "All companies",
        badge: "Overall",
      };
    case "single": {
      const sheet = sheets.find((candidate) => candidate.id === scope.sheetId);
      return {
        heading: sheet ? `${sheet.company} · ${sheet.title}` : "Company sheet",
        detail: "Company sheet standings",
        context: sheet?.company ?? "Company sheet",
        badge: "Company sheet",
      };
    }
    case "some":
      return {
        heading: `${scope.sheetIds.length} sheets`,
        detail: "Across the selected company sheets",
        context: `${scope.sheetIds.length} of ${sheets.length} sheets`,
        badge: "Selected sheets",
      };
  }
}

/**
 * Text for the picker trigger: "Overall · all 25 sheets", one sheet's heading, "3 of 25 sheets"
 * for a subset, or "No sheets selected". `sheets` is the full catalogue.
 */
export function sheetScopeLabel(
  scope: SheetScope,
  sheets: readonly Pick<CompanySheet, "id" | "company" | "title">[],
): string {
  switch (scope.kind) {
    case "empty":
    case "single":
      return describeSheetScope(scope, sheets).heading;
    case "all": {
      const count = sheets.length;
      const noun = count === 1 ? "sheet" : "sheets";
      return `${describeSheetScope(scope, sheets).heading} · all ${count} ${noun}`;
    }
    case "some":
      return describeSheetScope(scope, sheets).context;
  }
}
