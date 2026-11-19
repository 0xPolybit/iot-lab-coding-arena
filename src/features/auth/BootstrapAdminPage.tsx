import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowRight, Check, LockKeyhole, ShieldCheck } from "lucide-react";
import { useAuth } from "../../auth/useAuth";
import { BrandLogo } from "../../components/BrandLogo";
import { Button } from "../../components/ui/Button";
import { initializeFirstAdministrator, INITIAL_ADMIN_EMAIL } from "../../firebase/bootstrap";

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
    <main className="signin-screen">
      <section className="signin-story" aria-labelledby="bootstrap-story-title">
        <div className="brand-lockup signin-brand">
          <div className="brand-mark" aria-hidden="true">
            <BrandLogo />
          </div>
          <div className="brand-wordmark">
            <strong>IoT Lab</strong>
            <span>Coding Arena</span>
          </div>
        </div>
        <div className="signin-copy">
          <h1 id="bootstrap-story-title">
            Set up the
            <br />
            administrator account.
          </h1>
          <p className="signin-description">
            This one-time setup secures the workspace and enables the lab’s administrator tools.
          </p>
          <p className="signin-context">
            <span className="context-signal" /> First-run setup · Firestore controlled
          </p>
          <div className="signin-capabilities">
            <div>
              <LockKeyhole size={17} />
              <span>Restricted to the configured KIIT account</span>
              <Check size={15} className="capability-check" />
            </div>
            <div>
              <ShieldCheck size={17} />
              <span>Role and setup lock commit together</span>
              <Check size={15} className="capability-check" />
            </div>
          </div>
        </div>
        <div className="signin-footnote">
          <span>KIIT IoT Lab</span>
          <span>One-time administrator initialization</span>
        </div>
      </section>

      <section className="signin-panel" aria-labelledby="bootstrap-title">
        <div className="signin-panel-inner">
          <div className="signin-panel-mark">
            <ShieldCheck size={19} />
          </div>
          <h2 id="bootstrap-title">Initialize Administrator Account</h2>
          <p>
            Confirm the first administrator for <strong>{INITIAL_ADMIN_EMAIL}</strong>. This action
            can happen only once.
          </p>
          {error && (
            <div className="form-alert" role="alert">
              {error}
            </div>
          )}
          <Button
            className="google-signin"
            variant="secondary"
            onClick={() => void handleInitialize()}
            disabled={busy}
          >
            <span>{busy ? "Securing the workspace…" : "Initialize Administrator Account"}</span>
            {!busy && <ArrowRight size={16} className="google-arrow" />}
          </Button>
          <div className="signin-separator">
            <span /> <span>ONE-TIME SETUP</span> <span />
          </div>
          <div className="role-note">
            <div className="role-note-icon">
              <ShieldCheck size={16} />
            </div>
            <p>
              The profile promotion, permanent bootstrap lock, and audit entry are written in one
              Firestore transaction. Future role changes use Admin → Users.
            </p>
          </div>
          <p className="signin-policy">
            No administrator role can be selected or self-assigned here.
          </p>
        </div>
      </section>
    </main>
  );
}
