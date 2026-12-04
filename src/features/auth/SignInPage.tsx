import { useState } from "react";
import { ArrowRight, Check, LockKeyhole, ShieldCheck, TerminalSquare } from "lucide-react";
import { BrandLogo } from "../../components/BrandLogo";
import { Button } from "../../components/ui/Button";
import { useAuth } from "../../auth/useAuth";

export function SignInPage() {
  const { error: sessionError, signIn, signOut, clearError } = useAuth();
  const [busy, setBusy] = useState(false);
  const [switchingAccount, setSwitchingAccount] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSignIn() {
    setBusy(true);
    setError(null);
    clearError();
    try {
      await signIn();
    } catch (signInError) {
      setError(
        signInError instanceof Error ? signInError.message : "Google sign-in did not finish.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleSwitchAccount() {
    setSwitchingAccount(true);
    setError(null);
    clearError();
    try {
      await signOut();
    } catch (signOutError) {
      setError(
        signOutError instanceof Error
          ? signOutError.message
          : "Could not sign out of this account.",
      );
    } finally {
      setSwitchingAccount(false);
    }
  }

  return (
    <main className="signin-screen">
      <section className="signin-story" aria-labelledby="signin-title">
        <div className="signin-copy">
          <h1 id="signin-title">
            A steady bench
            <br />
            for solving problems.
          </h1>
          <p className="signin-description">
            Pick up the week’s problem, work in a full code editor, and see each run on your
            machine.
          </p>
          <p className="signin-context">
            <span className="context-signal" /> Weekly challenges · Local execution
          </p>
          <div className="signin-capabilities">
            <div>
              <TerminalSquare size={17} />
              <span>Compile and run on your device</span>
              <Check size={15} className="capability-check" />
            </div>
            <div>
              <LockKeyhole size={17} />
              <span>Sign in with your KIIT account</span>
              <Check size={15} className="capability-check" />
            </div>
            <div>
              <ShieldCheck size={17} />
              <span>Membership access is assigned by the lab</span>
              <Check size={15} className="capability-check" />
            </div>
          </div>
        </div>
        <div className="signin-footnote">
          <span>KIIT IoT Lab</span>
          <span>Desktop coding workspace</span>
        </div>
      </section>

      <section className="signin-panel" aria-label="Sign in">
        <div className="signin-panel-inner">
          <div className="signin-panel-mark is-logo">
            <BrandLogo />
          </div>
          <h2>Sign in to continue</h2>
          <p>
            Use the verified Google account issued with your <strong>@kiit.ac.in</strong> address.
          </p>
          {(error || sessionError) && (
            <div className="form-alert" role="alert">
              {error ?? sessionError}
            </div>
          )}
          <Button
            className="google-signin"
            variant="secondary"
            onClick={() => void handleSignIn()}
            disabled={busy}
          >
            <span className="google-g" aria-hidden="true">
              G
            </span>
            <span>
              {busy ? "Opening your system browser…" : "Continue with KIIT Google Account"}
            </span>
            {!busy && <ArrowRight size={16} className="google-arrow" />}
          </Button>
          {(error || sessionError) && (
            <button
              type="button"
              className="text-action signin-switch-account"
              onClick={() => void handleSwitchAccount()}
              disabled={busy || switchingAccount}
            >
              {switchingAccount ? "Signing out…" : "Switch account"}
            </button>
          )}
          <div className="signin-separator">
            <span /> <span>ACCOUNT ACCESS</span> <span />
          </div>
          <div className="role-note">
            <div className="role-note-icon">
              <ShieldCheck size={16} />
            </div>
            <p>
              Student, member, and admin access comes from the lab’s Firestore assignments. You
              can’t choose or change a role here.
            </p>
          </div>
          <p className="signin-policy">
            Your code runs locally. Firebase stores account and challenge data.
          </p>
        </div>
      </section>
    </main>
  );
}
