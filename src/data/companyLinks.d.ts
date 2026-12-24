export interface CompanyLinkGroup {
  label: string;
  links: { title: string; url: string }[];
}

export const linkedSheetIds: string[];

export function companyLinkGroups(sheetId: string): CompanyLinkGroup[];
