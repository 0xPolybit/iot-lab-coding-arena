import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowsClockwiseIcon, FlagCheckeredIcon, MedalIcon } from "@phosphor-icons/react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../auth/useAuth";
import { EmptyState, ErrorState } from "../../components/EmptyState";
import { getMarathonStandings, type MarathonWinner } from "../../firebase/events";
import { StudentCell } from "../leaderboard/StudentCell";
import {
  buildCompanyGroups,
  findSheetLocation,
  sheetCompanyPath,
} from "../questions/companyBank.js";
import { CompanyResultMark, SheetSkeleton } from "../questions/QuestionsBankParts";
import { useCompanySheets, useSheetQuestionCounts } from "../questions/useWeeklyQuestions";
import {
  marathonDates,
  marathonPhase,
  marathons,
  marathonTiming,
  type Marathon,
} from "./marathons";
import { useMarathonWinners } from "./useMarathonWinners";

const marathonSheetIds = marathons.map(({ sheetId }) => sheetId);
const solvedAtFormat = new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium",
  timeStyle: "short",
});

function LiveStandings({ marathon, total }: { marathon: Marathon; total: number | undefined }) {
  const { user } = useAuth();
  const standings = useQuery({
    queryKey: ["leaderboard", "marathon", marathon.id],
    queryFn: () => getMarathonStandings(marathon),
    staleTime: 60_000,
  });

  if (standings.isPending) return <SheetSkeleton label={`Loading ${marathon.title} standings`} />;
  if (standings.isError) {
    return <ErrorState error={standings.error} retry={() => void standings.refetch()} />;
  }
  const mine = standings.data.find((entry) => entry.uid === user?.uid);
  const solved = mine?.solvedCount ?? 0;

  return (
    <>
      {total !== undefined && (
        <div className="company-progress">
          <span
            className="bank-progress"
            role="progressbar"
            aria-label="Problems you solved in this marathon"
            aria-valuemin={0}
            aria-valuemax={total}
            aria-valuenow={solved}
          >
            <span style={{ width: `${(100 * solved) / total}%` }} />
          </span>
          <strong>
            {solved} of {total} solved
          </strong>
          {mine && <span>Rank {mine.rank}</span>}
        </div>
      )}
      {standings.data.length === 0 ? (
        <EmptyState
          icon={<FlagCheckeredIcon size={20} />}
          title="No solves yet"
          description="The first student to solve a problem takes the lead."
        />
      ) : (
        <div
          className="leaderboard-table marathon-table"
          role="table"
          aria-label={`${marathon.title} standings`}
        >
          <div className="leaderboard-row leaderboard-header" role="row">
            <span role="columnheader">Rank</span>
            <span role="columnheader">Student</span>
            <span role="columnheader">Solved</span>
            <span role="columnheader" data-wide>
              Last solve
            </span>
            <span role="columnheader">Points</span>
          </div>
          {standings.data.map((entry) => (
            <div
              className="leaderboard-row"
              role="row"
              key={entry.uid}
              data-self={entry.uid === user?.uid || undefined}
            >
              <span
                className="leaderboard-rank"
                data-rank={entry.rank <= 3 ? entry.rank : undefined}
                role="cell"
              >
                {entry.rank}
              </span>
              <StudentCell
                uid={entry.uid}
                name={entry.displayName}
                photoURL={entry.photoURL}
                isCurrentUser={entry.uid === user?.uid}
              />
              <span role="cell">{entry.solvedCount}</span>
              <span role="cell" data-wide>
                {solvedAtFormat.format(entry.lastSolvedAt)}
              </span>
              <strong role="cell">{entry.score.toLocaleString("en-IN")}</strong>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

function Winner({ winner }: { winner: MarathonWinner }) {
  const { user } = useAuth();
  return (
    <div className="marathon-winner">
      <MedalIcon size={20} aria-hidden="true" />
      <span>Winner</span>
      <StudentCell
        uid={winner.uid}
        name={winner.displayName}
        photoURL={winner.photoURL}
        isCurrentUser={winner.uid === user?.uid}
      />
      <span>
        {winner.solvedCount} solved, {winner.score.toLocaleString("en-IN")} points
      </span>
    </div>
  );
}

export function EventsPage() {
  const queryClient = useQueryClient();
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);
  const sheetsQuery = useCompanySheets();
  const groups = useMemo(() => buildCompanyGroups(sheetsQuery.data ?? []), [sheetsQuery.data]);
  const questionCounts = useSheetQuestionCounts(marathonSheetIds);
  const { winners } = useMarathonWinners(now);

  return (
    <div className="page-content events-page">
      <header className="page-header">
        <h1>Events</h1>
        <button
          type="button"
          className="page-icon-button"
          aria-label="Refresh"
          title="Refresh"
          onClick={() => void queryClient.invalidateQueries({ queryKey: ["leaderboard"] })}
        >
          <ArrowsClockwiseIcon size={16} aria-hidden="true" />
        </button>
      </header>

      {marathons.map((marathon, index) => {
        const phase = marathonPhase(marathon, now);
        const sheet = findSheetLocation(groups, marathon.sheetId);
        const result = winners.find((entry) => entry.marathon.id === marathon.id)?.query;
        return (
          <section className="marathon" key={marathon.id} aria-labelledby={marathon.id}>
            <header>
              {sheet && (
                <CompanyResultMark company={sheet.group.company} logoUrl={sheet.group.logoUrl} />
              )}
              <div>
                <h2 id={marathon.id}>{marathon.title}</h2>
                <p>
                  {marathonDates(marathon)}
                  <span>{marathonTiming(marathon, now)}</span>
                </p>
              </div>
              {phase === "live" && sheet && (
                <Link
                  className="marathon-action"
                  to={sheetCompanyPath(groups, marathon.sheetId) ?? "/questions"}
                >
                  Solve problems
                </Link>
              )}
            </header>
            {phase !== "ended" && sheet && (
              <p className="marathon-rule">
                <MedalIcon size={16} aria-hidden="true" />
                Solve the most problems on the {sheet.group.company} sheet between these dates to
                win a badge. Earlier solves do not count, and ties go to whoever finishes first.
              </p>
            )}
            {phase === "live" && (
              <LiveStandings marathon={marathon} total={questionCounts[index]} />
            )}
            {result?.isPending && <SheetSkeleton label={`Loading the ${marathon.title} winner`} />}
            {result?.isError && (
              <ErrorState error={result.error} retry={() => void result.refetch()} />
            )}
            {result?.isSuccess &&
              (result.data ? <Winner winner={result.data} /> : <p>No one solved a problem.</p>)}
          </section>
        );
      })}
    </div>
  );
}
