import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "../../components/ui/Button";
import { publishMarathonWinners } from "../../firebase/events";
import { publishLeaderboardSnapshot } from "../../firebase/leaderboard";
import { UsersManagement } from "./UsersManagement";

export function AdminPage() {
  const queryClient = useQueryClient();
  const publishSnapshot = useMutation({
    mutationFn: async () => {
      const metadata = await publishLeaderboardSnapshot();
      await publishMarathonWinners();
      return metadata;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["leaderboard"] }),
  });

  return (
    <div className="page-content admin-page">
      <header className="page-header">
        <h1>Admin</h1>
        {publishSnapshot.isError && (
          <p className="form-error" role="alert">
            {publishSnapshot.error.message}
          </p>
        )}
        {publishSnapshot.isSuccess && (
          <p role="status">Published {publishSnapshot.data.participantCount} participants</p>
        )}
        <Button
          className="page-action"
          title="Students see the standings as of the last publish"
          disabled={publishSnapshot.isPending}
          onClick={() => publishSnapshot.mutate()}
        >
          {publishSnapshot.isPending ? "Publishing…" : "Publish standings"}
        </Button>
      </header>
      <UsersManagement />
    </div>
  );
}
