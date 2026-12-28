import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowsClockwiseIcon,
  CertificateIcon,
  FlagCheckeredIcon,
  MedalIcon,
} from "@phosphor-icons/react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../auth/useAuth";
import { EmptyState, ErrorState } from "../../components/EmptyState";
import { Button } from "../../components/ui/Button";
import { getMarathonStandings } from "../../firebase/events";
import { CertificateDialog } from "../certificates/CertificateDialog";
import { marathonCertificate, type Certificate } from "../certificates/certificates";
import { StudentCell } from "../leaderboard/StudentCell";
import {
  buildCompanyGroups,
  findSheetLocation,
  sheetCompanyPath,
} from "../questions/companyBank.js";
import { CompanyResultMark, SheetSkeleton } from "../questions/QuestionsBankParts";
import { useCompanySheets, useSheetQuestionCounts } from "../questions/useWeeklyQuestions";
import {
  earnsMarathonBadge,
  isMarathonParticipant,
  marathonDates,
  marathonPhase,
  marathons,
  marathonTiming,
  type Marathon,
  type MarathonPhase,
  type MarathonStanding,
} from "./marathons";

const marathonSheetIds = marathons.map(({ sheetId }) => sheetId);
const solvedAtFormat = new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium",
  timeStyle: "short",
});

/** "3 + 2" is three solved during the marathon and two before it. */
function solvedLabel({ solvedCount, solvedBefore }: MarathonStanding): string {
  return solvedBefore > 0 ? `${solvedCount} + ${solvedBefore}` : String(solvedCount);
}

function solvedDescription({ solvedCount, solvedBefore }: MarathonStanding): string {
  return `${solvedCount} solved during the marathon, ${solvedBefore} before it`;
}

function MarathonStandings({
  marathon,
  phase,
  total,
}: {
  marathon: Marathon;
  phase: MarathonPhase;
  total: number | undefined;
}) {
  const { user } = useAuth();
  const [certificate, setCertificate] = useState<Certificate | null>(null);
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
  const solvedDuring = mine?.solvedCount ?? 0;
  const solvedInAll = solvedDuring + (mine?.solvedBefore ?? 0);
  const participants = standings.data.filter(isMarathonParticipant);

  return (
    <>
      {total !== undefined && (
        <div className="company-progress">
          <span
            className="bank-progress"
            role="progressbar"
            aria-label="Problems you solved on this sheet"
            aria-valuemin={0}
            aria-valuemax={total}
            aria-valuenow={solvedInAll}
            aria-valuetext={mine && solvedDescription(mine)}
          >
            <span style={{ width: `${(100 * solvedDuring) / total}%` }} />
            <span style={{ width: `${(100 * (solvedInAll - solvedDuring)) / total}%` }} />
          </span>
          <strong title={mine && solvedDescription(mine)}>
            {mine ? solvedLabel(mine) : 0} of {total} solved
          </strong>
          {mine && isMarathonParticipant(mine) && <span>Rank {mine.rank}</span>}
          {/* The rank is final only once the marathon has ended. */}
          {user && mine && phase === "ended" && isMarathonParticipant(mine) && (
            <Button
              className="marathon-certificate"
              variant="secondary"
              size="sm"
              onClick={() =>
                setCertificate(
                  marathonCertificate(user.displayName, marathon, mine, participants.length),
                )
              }
            >
              <CertificateIcon size={15} aria-hidden="true" />
              View certificate
            </Button>
          )}
        </div>
      )}
      {participants.length === 0 ? (
        <EmptyState
          icon={<FlagCheckeredIcon size={20} />}
          title={phase === "live" ? "No solves yet" : "No one solved a problem"}
          description={
            phase === "live"
              ? "The first student to solve a problem takes the lead."
              : "This marathon ended without a badge."
          }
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
            <span role="columnheader">Badge</span>
            <span role="columnheader">Solved</span>
            <span role="columnheader" data-wide>
              Last solve
            </span>
            <span role="columnheader">Points</span>
          </div>
          {participants.map((entry) => (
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
              <span role="cell">
                {earnsMarathonBadge(entry, phase) ? (
                  <MedalIcon size={16} aria-label="Earned the badge" />
                ) : (
                  "—"
                )}
              </span>
              <span
                role="cell"
                title={solvedDescription(entry)}
                aria-label={solvedDescription(entry)}
              >
                {solvedLabel(entry)}
              </span>
              <span role="cell" data-wide>
                {entry.lastSolvedAt === null ? "—" : solvedAtFormat.format(entry.lastSolvedAt)}
              </span>
              <strong role="cell">{entry.score.toLocaleString("en-IN")}</strong>
            </div>
          ))}
        </div>
      )}
      {certificate && (
        <CertificateDialog certificate={certificate} onClose={() => setCertificate(null)} />
      )}
    </>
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
            {sheet && (
              <p className="marathon-rule">
                <MedalIcon size={16} aria-hidden="true" />
                Win a badge by solving the most problems during the marathon, or by finishing the
                whole {sheet.group.company} sheet. Ties go to whoever finishes first. In 3 + 2, the
                2 were solved before the marathon and do not affect rank.
              </p>
            )}
            {phase !== "upcoming" && (
              <MarathonStandings marathon={marathon} phase={phase} total={questionCounts[index]} />
            )}
          </section>
        );
      })}
    </div>
  );
}
