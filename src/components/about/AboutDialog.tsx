import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { getVersion } from "@tauri-apps/api/app";
import { isTauri } from "@tauri-apps/api/core";
import { openUrl } from "@tauri-apps/plugin-opener";
import { useQuery } from "@tanstack/react-query";
import {
  DownloadSimpleIcon,
  GithubLogoIcon,
  InfoIcon,
  LinkedinLogoIcon,
  XIcon,
  type Icon,
} from "@phosphor-icons/react";
import packageMetadata from "../../../package.json";
import { desktopDownloads } from "../../lib/desktopDownloads";
import { BrandLogo } from "../BrandLogo";
import { Button, ButtonAnchor } from "../ui/Button";
import "./AboutDialog.css";

// productName in src-tauri/tauri.conf.json.
const APP_NAME = "IoT Lab Coding Arena";
const DESCRIPTION =
  "Practice company interview problems with solutions that run on this device. Leaderboard standings show practice progress, not official results.";

interface Credit {
  name: string;
  linkedin: string;
  github?: string;
}

const CREDITS: Credit[] = [
  {
    name: "Swastik Biswas",
    linkedin: "https://www.linkedin.com/in/polybit/",
    github: "https://github.com/0xPolybit",
  },
];
const FOCUSABLE_SELECTOR =
  'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

async function loadAppVersion(): Promise<string> {
  return isTauri() ? getVersion() : packageMetadata.version;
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

interface CreditLinkProps {
  name: string;
  service: "LinkedIn" | "GitHub";
  url: string;
  Icon: Icon;
}

// In the desktop app, links open in the default browser through the opener plugin. Each URL
// must also be allowed in src-tauri/capabilities/default.json.
function CreditLink({ name, service, url, Icon }: CreditLinkProps) {
  const label = `${name} on ${service}`;
  return (
    <a
      className="about-credit-link"
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      title={label}
      aria-label={label}
      onClick={(event) => {
        if (!isTauri()) return;
        event.preventDefault();
        void openUrl(url);
      }}
    >
      <Icon size={15} aria-hidden="true" />
    </a>
  );
}

export function AboutDialog() {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const runtimeQuery = useQuery({
    queryKey: ["about-app-version"],
    queryFn: loadAppVersion,
    enabled: open,
    staleTime: Number.POSITIVE_INFINITY,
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

  const loadingLabel = runtimeQuery.isError ? "Unknown" : "Loading…";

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
        <InfoIcon size={17} aria-hidden="true" />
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
                    <span className="about-selectable">{runtimeQuery.data ?? loadingLabel}</span>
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
                  <XIcon size={15} aria-hidden="true" />
                </Button>
              </header>

              <p id="about-dialog-description" className="about-description">
                {DESCRIPTION}
              </p>

              <div>
                <ButtonAnchor
                  variant="primary"
                  size="sm"
                  href={desktopDownloads}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(event) => {
                    if (!isTauri()) return;
                    event.preventDefault();
                    void openUrl(desktopDownloads);
                  }}
                >
                  <DownloadSimpleIcon size={15} aria-hidden="true" />
                  Download app
                </ButtonAnchor>
              </div>

              <section className="about-credits" aria-labelledby="about-credits-title">
                <h3 id="about-credits-title" className="about-section-title">
                  Credits
                </h3>
                <ul>
                  {CREDITS.map((credit) => (
                    <li key={credit.name}>
                      {credit.name}
                      <CreditLink
                        name={credit.name}
                        service="LinkedIn"
                        url={credit.linkedin}
                        Icon={LinkedinLogoIcon}
                      />
                      {credit.github && (
                        <CreditLink
                          name={credit.name}
                          service="GitHub"
                          url={credit.github}
                          Icon={GithubLogoIcon}
                        />
                      )}
                    </li>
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
