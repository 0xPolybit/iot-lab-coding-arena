import type { CompanySheet } from "../../types/models";

/** The standings query that a sheet selection maps to. */
export type SheetScope =
  | { kind: "empty" }
  | { kind: "all"; sheetIds: string[] }
  | { kind: "single"; sheetId: string }
  | { kind: "some"; sheetIds: string[] };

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

/**
 * Names a scope for the picker trigger and the standings: "All sheets", one sheet's title,
 * "3 of 25 sheets" for a subset, or "No sheets selected". `sheets` is the full catalogue.
 */
export function sheetScopeLabel(
  scope: SheetScope,
  sheets: readonly Pick<CompanySheet, "id" | "title">[],
): string {
  switch (scope.kind) {
    case "empty":
      return "No sheets selected";
    case "all":
      return "All sheets";
    case "single":
      return sheets.find((sheet) => sheet.id === scope.sheetId)?.title ?? "Company sheet";
    case "some":
      return `${scope.sheetIds.length} of ${sheets.length} sheets`;
  }
}
