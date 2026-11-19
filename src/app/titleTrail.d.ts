export interface TitleCrumb {
  label: string;
  /** Where an ancestor crumb links. The last crumb is the current page and is never a link. */
  to?: string;
}

export const QUESTIONS_BANK_CRUMB: Readonly<TitleCrumb>;

export function routeTrail(pathname: string): TitleCrumb[];
export function bankTrail(options?: {
  company?: string;
  companyPath?: string;
  title?: string;
}): TitleCrumb[];
