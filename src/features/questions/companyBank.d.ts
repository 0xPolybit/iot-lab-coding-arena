import type { CompanySheet } from "../../types/models";

export interface CompanyGroup {
  /** URL segment for the company page, unique across the bank. */
  slug: string;
  /** Trimmed company name shown to students. */
  company: string;
  /** First logo that any of the company's sheets provides. */
  logoUrl: string | null;
  /** The company's sheets, ordered by title. */
  sheets: CompanySheet[];
  /** True only when every sheet for the company is archived. */
  archived: boolean;
}

export interface SheetLocation {
  group: CompanyGroup;
  sheet: CompanySheet;
}

export type CompanyPageResolution =
  | { status: "found"; group: CompanyGroup; sheet: CompanySheet }
  | { status: "redirect"; to: string }
  | { status: "unknown" };

export function slugifyCompany(value: string | null | undefined): string;
export function buildCompanyGroups(sheets: CompanySheet[]): CompanyGroup[];
export function companyPath(slug: string, sheetId?: string | null): string;
export function findSheetLocation(
  groups: CompanyGroup[],
  sheetId: string | null | undefined,
): SheetLocation | null;
export function chooseCompanySheet(group: CompanyGroup, sheetId?: string | null): CompanySheet;
export function resolveCompanyPage(input: {
  groups: CompanyGroup[];
  slug: string | null | undefined;
  sheetId: string | null | undefined;
}): CompanyPageResolution;
export function sheetCompanyPath(
  groups: CompanyGroup[],
  sheetId: string | null | undefined,
): string | null;
export function filterCompanyGroups(
  groups: CompanyGroup[],
  query: string | null | undefined,
): CompanyGroup[];
export function problemLabel(count: number | null | undefined): string;
export function problemCountForGroup(
  group: CompanyGroup,
  countOf: (sheetId: string) => number | undefined,
): number | null;
