import { useMemo, useState } from "react";
import { Building2, RefreshCw, Search } from "lucide-react";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import { EmptyState, ErrorState } from "../../components/EmptyState";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { PageHeading } from "../../components/PageHeading";
import type { CompanySheet } from "../../types/models";
import {
  buildCompanyGroups,
  companyPath,
  filterCompanyGroups,
  sheetCompanyPath,
} from "./companyBank.js";
import { CompanyResultMark, SheetSkeleton } from "./QuestionsBankParts";
import { useCompanySheets } from "./useWeeklyQuestions";

const emptySheets: CompanySheet[] = [];

function countLabel(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

export function QuestionsPage() {
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState("");
  const sheetsQuery = useCompanySheets();
  const sheets = sheetsQuery.data ?? emptySheets;
  const groups = useMemo(() => buildCompanyGroups(sheets), [sheets]);
  const visibleGroups = useMemo(() => filterCompanyGroups(groups, search), [groups, search]);

  // Old /questions?sheet=<id> links move to the company page that owns the sheet.
  const legacySheetId = searchParams.get("sheet") ?? searchParams.get("week");
  const legacyPath = sheetsQuery.isSuccess ? sheetCompanyPath(groups, legacySheetId) : null;
  if (legacyPath) return <Navigate to={legacyPath} replace />;

  return (
    <div className="page-content weekly-questions-page">
      <PageHeading
        title="Questions bank"
        description="Browse interview question sets by company. Work at your own pace; active coding time breaks leaderboard ties."
        actions={
          <Button variant="secondary" size="sm" onClick={() => void sheetsQuery.refetch()}>
            <RefreshCw size={14} /> Refresh
          </Button>
        }
      />

      {sheetsQuery.isError && (
        <ErrorState error={sheetsQuery.error} retry={() => void sheetsQuery.refetch()} />
      )}
      {sheetsQuery.isPending && <SheetSkeleton label="Loading the questions bank" />}

      {sheetsQuery.isSuccess && groups.length > 0 && (
        <section className="company-sheet-browser" aria-label="Find a company">
          <div className="company-sheet-search">
            <Search size={16} aria-hidden="true" />
            <input
              type="search"
              aria-label="Search companies and sheets"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search companies or sheets…"
              autoComplete="off"
            />
            <span className="company-sheet-search-count" aria-live="polite">
              {countLabel(visibleGroups.length, "company", "companies")}
            </span>
          </div>
          {visibleGroups.length > 0 ? (
            <ul className="company-sheet-results" aria-label="Companies">
              {visibleGroups.map((group) => (
                <li key={group.slug}>
                  <Link className="company-sheet-result" to={companyPath(group.slug)}>
                    <CompanyResultMark company={group.company} logoUrl={group.logoUrl} />
                    <span className="company-sheet-result-copy">
                      <strong>{group.company}</strong>
                      <small>{countLabel(group.sheets.length, "sheet", "sheets")}</small>
                    </span>
                    {group.archived && <Badge tone="quiet">Archived</Badge>}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="company-sheet-search-empty" role="status">
              No companies match “{search.trim()}”. Try a company name or a sheet title.
            </p>
          )}
        </section>
      )}

      {sheetsQuery.isSuccess && groups.length === 0 && (
        <EmptyState
          icon={<Building2 size={20} />}
          title="No companies in the bank yet"
          description="Published company question sets will appear here when an administrator adds them."
        />
      )}
    </div>
  );
}
