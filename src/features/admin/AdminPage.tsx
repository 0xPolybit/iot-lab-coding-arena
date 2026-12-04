import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ShieldCheck } from "lucide-react";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { publishLeaderboardSnapshot } from "../../firebase/leaderboard";
import { UsersManagement } from "./UsersManagement";

export function AdminPage() {
  const queryClient = useQueryClient();
  const publishSnapshot = useMutation({
    mutationFn: publishLeaderboardSnapshot,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["leaderboard"] }),
  });

  return (
    <div className="page-content admin-page">
      <div className="page-toolbar">
        <Badge tone="strong">
          <ShieldCheck size={13} /> Admin
        </Badge>
      </div>
      <div className="admin-layout">
        <p className="admin-nav-note">
          Administrative writes are protected by Firestore Security Rules.
        </p>
        <div className="admin-section-content">
          <section
            className="admin-leaderboard-publish"
            aria-labelledby="leaderboard-publish-title"
          >
            <div>
              <h2 id="leaderboard-publish-title">Leaderboard snapshot</h2>
              <p>
                Publish compact standings for the current company catalog. Students read this shared
                snapshot instead of scanning attempts; publish again after catalog or submission
                changes.
              </p>
            </div>
            <Button
              type="button"
              variant="secondary"
              disabled={publishSnapshot.isPending}
              onClick={() => publishSnapshot.mutate()}
            >
              {publishSnapshot.isPending ? "Publishing…" : "Publish standings"}
            </Button>
            {publishSnapshot.isError && (
              <p className="admin-publish-feedback is-error" role="alert">
                {publishSnapshot.error.message}
              </p>
            )}
            {publishSnapshot.isSuccess && (
              <p className="admin-publish-feedback" role="status">
                Published {publishSnapshot.data.participantCount} participants across{" "}
                {publishSnapshot.data.sheetIds.length} sheets. The new snapshot is now available.
              </p>
            )}
          </section>
          <UsersManagement />
        </div>
      </div>
    </div>
  );
}
