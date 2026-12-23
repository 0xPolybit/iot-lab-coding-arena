import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../../auth/useAuth";
import { Button } from "../../components/ui/Button";
import { initializeFirstAdministrator, INITIAL_ADMIN_EMAIL } from "../../firebase/bootstrap";
import { AuthLayout } from "./AuthLayout";

export function BootstrapAdminPage() {
  const { refreshUser } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleInitialize() {
    setBusy(true);
    setError(null);
    try {
      await initializeFirstAdministrator();
      await refreshUser();
      await queryClient.invalidateQueries({ queryKey: ["system-bootstrap"] });
      navigate("/arena", { replace: true });
    } catch (bootstrapError) {
      setError(
        bootstrapError instanceof Error
          ? bootstrapError.message
          : "Administrator setup could not be completed. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthLayout title="Set up the first administrator">
      <p>
        <strong>{INITIAL_ADMIN_EMAIL}</strong> becomes the administrator. This can be done only
        once.
      </p>
      {error && (
        <div className="form-alert" role="alert">
          {error}
        </div>
      )}
      <Button variant="primary" onClick={() => void handleInitialize()} disabled={busy}>
        {busy ? "Setting up…" : "Become administrator"}
      </Button>
    </AuthLayout>
  );
}
