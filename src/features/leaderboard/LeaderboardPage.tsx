import { useQuery } from "@tanstack/react-query";
import { Medal, Trophy } from "lucide-react";
import { Badge } from "../../components/ui/Badge";
import { EmptyState, ErrorState } from "../../components/EmptyState";
import { PageHeading } from "../../components/PageHeading";
import { getLeaderboard } from "../../firebase/leaderboard";
import { useAuth } from "../../auth/useAuth";
import { listPublishedWeeks } from "../../firebase/questions";

export function LeaderboardPage() {
  const { user } = useAuth();
  const weeksQuery = useQuery({ queryKey: ["weeks"], queryFn: listPublishedWeeks });
  const activeWeek = weeksQuery.data?.[0] ?? null;
  const leaderboard = useQuery({
    queryKey: ["leaderboard", activeWeek?.id],
    queryFn: () => (activeWeek ? getLeaderboard(activeWeek.id) : Promise.resolve([])),
    enabled: weeksQuery.isSuccess,
  });

  return (
    <div className="page-content">
      <PageHeading
        title="Leaderboard"
        description={
          activeWeek
            ? `Standings for ${activeWeek.title}, published by IoT Lab administrators.`
            : "Weekly standings published by IoT Lab administrators."
        }
        actions={
          <Badge tone="quiet">
            <Medal size={13} /> Admin-managed
          </Badge>
        }
      />
      {leaderboard.isError && (
        <ErrorState error={leaderboard.error} retry={() => void leaderboard.refetch()} />
      )}
      {leaderboard.isPending && (
        <div className="loading-row" role="status">
          <span className="context-signal" /> Loading standings…
        </div>
      )}
      {leaderboard.isSuccess && leaderboard.data.length === 0 && (
        <EmptyState
          icon={<Trophy size={20} />}
          title="Standings will appear here"
          description="There are no published leaderboard entries yet. The IoT Lab manages the verified standings."
        />
      )}
      {leaderboard.data && leaderboard.data.length > 0 && (
        <div className="leaderboard-panel">
          <div className="leaderboard-panel-heading">
            <h2>Weekly standings</h2>
            <span>Top {leaderboard.data.length}</span>
          </div>
          <div className="leaderboard-table" role="table" aria-label="Weekly leaderboard">
            <div className="leaderboard-row leaderboard-header" role="row">
              <span>Rank</span>
              <span>Student</span>
              <span>Questions solved</span>
              <span>Score</span>
            </div>
            {leaderboard.data.map((entry) => (
              <div
                className={`leaderboard-row${entry.uid === user?.uid ? " current-user" : ""}`}
                role="row"
                key={entry.uid}
              >
                <span className="rank-number">{String(entry.rank).padStart(2, "0")}</span>
                <span className="leaderboard-user">
                  {entry.photoURL ? (
                    <img src={entry.photoURL} alt="" referrerPolicy="no-referrer" />
                  ) : (
                    <span className="leaderboard-avatar">
                      {entry.displayName.slice(0, 1).toUpperCase()}
                    </span>
                  )}
                  <span>
                    {entry.displayName}
                    {entry.uid === user?.uid && <Badge tone="signal">You</Badge>}
                  </span>
                </span>
                <span className="leaderboard-solved">{entry.solvedCount}</span>
                <span className="leaderboard-score">{entry.score.toLocaleString("en-IN")}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
