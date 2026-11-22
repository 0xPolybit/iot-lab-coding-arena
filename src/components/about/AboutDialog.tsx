import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { getTauriVersion, getVersion } from "@tauri-apps/api/app";
import { isTauri } from "@tauri-apps/api/core";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowUpCircle,
  CircleAlert,
  CircleCheck,
  Info,
  LoaderCircle,
  X,
  type LucideIcon,
} from "lucide-react";
import packageMetadata from "../../../package.json";
import { isUpdateAvailable } from "../../lib/appVersion";
import { BrandLogo } from "../BrandLogo";
import { Button } from "../ui/Button";
import "./AboutDialog.css";

// productName in src-tauri/tauri.conf.json.
const APP_NAME = "IoT Lab Coding Arena";
const BROWSER_PREVIEW = "Browser preview";
const LATEST_RELEASE_URL =
  "https://api.github.com/repos/0xPolybit/iot-lab-coding-arena/releases/latest";
const RELEASE_TIMEOUT_MS = 10_000;
const DESCRIPTION =
  "IoT Lab Coding Arena is where KIIT students practice company interview problems from company-specific sheets. Solutions compile and run on this device through a local judge, and attempts and progress are saved to Firestore. The leaderboard ranks standings from saved scores and elapsed coding time, so it shows practice progress rather than authoritative results.";
const CREDITS = ["Swastik Biswas", "Himanshi Saxena", "Kushagra"];
const FOCUSABLE_SELECTOR =
  'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

interface RuntimeInfo {
  appVersion: string;
  tauriVersion: string;
}

type UpdateCheck =
  | { state: "checking" }
  | { state: "current"; latest: string }
  | { state: "available"; latest: string; running: string }
  | { state: "unavailable" };

async function loadRuntimeInfo(): Promise<RuntimeInfo> {
  if (!isTauri()) return { appVersion: packageMetadata.version, tauriVersion: BROWSER_PREVIEW };
  const [appVersion, tauriVersion] = await Promise.all([getVersion(), getTauriVersion()]);
  return { appVersion, tauriVersion };
}

// Reads the tag of the newest published release (GitHub omits drafts and prereleases here). A
// plain timer is used instead of AbortSignal.timeout or AbortSignal.any, which older WebKitGTK
// builds on Linux do not provide.
async function fetchLatestReleaseTag(): Promise<string> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), RELEASE_TIMEOUT_MS);
  try {
    const response = await fetch(LATEST_RELEASE_URL, {
      headers: { Accept: "application/vnd.github+json" },
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`GitHub responded with ${response.status}.`);
    const tagName = ((await response.json()) as { tag_name?: unknown } | null)?.tag_name;
    if (typeof tagName !== "string") throw new Error("The latest release has no version tag.");
    return tagName;
  } finally {
    window.clearTimeout(timer);
  }
}

function resolveUpdateCheck(
  runningVersion: string | undefined,
  runtimeFailed: boolean,
  release: { data: string | undefined; isError: boolean; isFetching: boolean },
): UpdateCheck {
  if (runtimeFailed) return { state: "unavailable" };
  if (!runningVersion || release.isFetching) return { state: "checking" };
  // A failed refresh reports an error even when an older tag is still cached.
  if (release.isError || release.data === undefined) return { state: "unavailable" };
  const newer = isUpdateAvailable(runningVersion, release.data);
  if (newer === null) return { state: "unavailable" };
  const latest = release.data.replace(/^v/i, "");
  return newer
    ? { state: "available", latest, running: runningVersion }
    : { state: "current", latest };
}

function statusCopy(check: UpdateCheck): { Icon: LucideIcon; title: string; detail: string } {
  switch (check.state) {
    case "checking":
      return {
        Icon: LoaderCircle,
        title: "Checking for updates…",
        detail: "Comparing with the latest published release.",
      };
    case "current":
      return {
        Icon: CircleCheck,
        title: "You are on the latest version.",
        detail: `Latest published release: ${check.latest}.`,
      };
    case "available":
      return {
        Icon: ArrowUpCircle,
        title: `Version ${check.latest} is available.`,
        detail: `You are running ${check.running}.`,
      };
    case "unavailable":
      return {
        Icon: CircleAlert,
        title: "Could not check for updates.",
        detail: "Check your connection and try again.",
      };
  }
}

// Keeps Tab and Shift+Tab inside the dialog while it is open.
function keepFocusInside(event: KeyboardEvent, dialog: HTMLElement) {
  const focusable = dialog.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR);
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (!first || !last) return;
  const active = document.activeElement;
  const focusInside = active instanceof Node && dialog.contains(active);
  if (event.shiftKey) {
    if (!focusInside || active === first) {
      event.preventDefault();
      last.focus();
    }
  } else if (!focusInside || active === last) {
    event.preventDefault();
    first.focus();
  }
}

export function AboutDialog() {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const runtimeQuery = useQuery({
    queryKey: ["about-runtime-info"],
    queryFn: loadRuntimeInfo,
    enabled: open,
    staleTime: Number.POSITIVE_INFINITY,
    retry: false,
  });

  const releaseQuery = useQuery({
    queryKey: ["about-latest-release"],
    queryFn: fetchLatestReleaseTag,
    enabled: open,
    staleTime: 10 * 60_000,
    retry: false,
  });

  // Every close path (Escape, the close button, a backdrop press) returns focus to the trigger.
  const closeDialog = useCallback(() => {
    setOpen(false);
    triggerRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        closeDialog();
      } else if (event.key === "Tab" && dialogRef.current) {
        keepFocusInside(event, dialogRef.current);
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, closeDialog]);

  const runtime = runtimeQuery.data;
  const check = resolveUpdateCheck(runtime?.appVersion, runtimeQuery.isError, releaseQuery);
  const status = statusCopy(check);
  const StatusIcon = status.Icon;
  const loadingLabel = runtimeQuery.isError ? "Unknown" : "Loading…";
  const firebaseProjectId: string = import.meta.env.VITE_FIREBASE_PROJECT_ID ?? "";

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className="nav-link about-trigger"
        aria-label="About this app"
        title="About this app"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
      >
        <Info size={17} strokeWidth={1.8} aria-hidden="true" />
      </button>
      {open &&
        createPortal(
          <div
            className="about-backdrop"
            onMouseDown={(event) => {
              if (event.target !== event.currentTarget) return;
              // Cancel the press's default focus move, which would otherwise leave focus on <body>.
              event.preventDefault();
              closeDialog();
            }}
          >
            <section
              ref={dialogRef}
              className="about-dialog"
              role="dialog"
              aria-modal="true"
              aria-labelledby="about-dialog-title"
              aria-describedby="about-dialog-description"
            >
              <header className="about-header">
                <div className="brand-mark" aria-hidden="true">
                  <BrandLogo />
                </div>
                <div className="about-heading">
                  <h2 id="about-dialog-title">{APP_NAME}</h2>
                  <p className="about-version">
                    Version{" "}
                    <span className="about-selectable">{runtime?.appVersion ?? loadingLabel}</span>
                  </p>
                </div>
                <Button
                  ref={closeRef}
                  type="button"
                  variant="ghost"
                  size="iconSm"
                  className="about-close"
                  aria-label="Close"
                  title="Close"
                  onClick={closeDialog}
                >
                  <X size={15} aria-hidden="true" />
                </Button>
              </header>

              <div
                className="about-status"
                data-state={check.state}
                role="status"
                aria-live="polite"
              >
                <span className="about-status-icon" aria-hidden="true">
                  <StatusIcon
                    size={16}
                    className={check.state === "checking" ? "about-spin" : undefined}
                  />
                </span>
                <div className="about-status-copy">
                  <strong>{status.title}</strong>
                  <span>{status.detail}</span>
                </div>
                {check.state === "unavailable" && (
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    className="about-retry"
                    onClick={() => void releaseQuery.refetch()}
                  >
                    Try again
                  </Button>
                )}
              </div>

              <p id="about-dialog-description" className="about-description">
                {DESCRIPTION}
              </p>

              <dl className="about-facts">
                <div className="about-fact">
                  <dt>Firebase project</dt>
                  <dd className="about-selectable">{firebaseProjectId || "Not configured"}</dd>
                </div>
                <div className="about-fact">
                  <dt>Tauri version</dt>
                  <dd className="about-selectable">{runtime?.tauriVersion ?? loadingLabel}</dd>
                </div>
              </dl>

              <section className="about-credits" aria-labelledby="about-credits-title">
                <h3 id="about-credits-title" className="about-section-title">
                  Credits
                </h3>
                <ul>
                  {CREDITS.map((name) => (
                    <li key={name}>{name}</li>
                  ))}
                </ul>
              </section>
            </section>
          </div>,
          document.body,
        )}
    </>
  );
}
