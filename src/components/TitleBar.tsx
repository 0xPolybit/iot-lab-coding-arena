import { useEffect, useState } from "react";
import { ChevronRight, Copy, Minus, Square, X } from "lucide-react";
import { Link } from "react-router-dom";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { useTitleCrumbs } from "../app/titleTrailContext";
import { BrandLogo } from "./BrandLogo";

const APP_NAME = "IoT Lab Coding Arena";

// The native frame is off in tauri.conf.json, so this strip replaces it. In a plain browser
// there is no window to control, so nothing is rendered there.
function isDesktopShell(): boolean {
  return typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;
}

export function TitleBar() {
  const desktop = isDesktopShell();
  const [maximized, setMaximized] = useState(false);
  const crumbs = useTitleCrumbs();

  useEffect(() => {
    if (!desktop) return undefined;
    const appWindow = getCurrentWindow();
    let mounted = true;
    const syncMaximized = () => {
      void appWindow
        .isMaximized()
        .then((value) => {
          if (mounted) setMaximized(value);
        })
        .catch(() => undefined);
    };
    syncMaximized();
    const stopListening = appWindow.onResized(syncMaximized);
    return () => {
      mounted = false;
      void stopListening.then((stop) => stop()).catch(() => undefined);
    };
  }, [desktop]);

  if (!desktop) return null;

  const appWindow = getCurrentWindow();
  const lastIndex = crumbs.length - 1;

  return (
    <header className="titlebar">
      {/* Drag regions hold the brand and the empty space. The crumbs sit outside them so their
          links receive clicks instead of starting a window drag. */}
      <div className="titlebar-drag titlebar-brand" data-tauri-drag-region="deep">
        <span className="titlebar-mark" aria-hidden="true">
          <BrandLogo />
        </span>
        <span className="titlebar-title">{APP_NAME}</span>
      </div>
      {crumbs.length > 0 && (
        <>
          <span className="titlebar-divider" aria-hidden="true" />
          <nav className="titlebar-crumbs" aria-label="Breadcrumb">
            <ol>
              {crumbs.map((crumb, index) => {
                const current = index === lastIndex;
                return (
                  <li className="titlebar-crumb" key={`${index}:${crumb.label}`}>
                    {!current && crumb.to ? (
                      <Link className="breadcrumb-root" to={crumb.to}>
                        {crumb.label}
                      </Link>
                    ) : (
                      <span
                        className={current ? "breadcrumb-current" : "breadcrumb-root"}
                        aria-current={current ? "page" : undefined}
                      >
                        {crumb.label}
                      </span>
                    )}
                    {!current && (
                      <ChevronRight
                        className="titlebar-crumb-separator"
                        size={12}
                        aria-hidden="true"
                      />
                    )}
                  </li>
                );
              })}
            </ol>
          </nav>
        </>
      )}
      <div
        className="titlebar-drag titlebar-filler"
        data-tauri-drag-region="deep"
        aria-hidden="true"
      />
      <div className="titlebar-controls">
        <button
          type="button"
          className="titlebar-button"
          aria-label="Minimize window"
          title="Minimize"
          onClick={() => void appWindow.minimize()}
        >
          <Minus size={14} strokeWidth={1.6} aria-hidden="true" />
        </button>
        <button
          type="button"
          className="titlebar-button"
          aria-label={maximized ? "Restore window" : "Maximize window"}
          title={maximized ? "Restore" : "Maximize"}
          onClick={() => void appWindow.toggleMaximize()}
        >
          {maximized ? (
            <Copy size={13} strokeWidth={1.6} aria-hidden="true" />
          ) : (
            <Square size={12} strokeWidth={1.6} aria-hidden="true" />
          )}
        </button>
        <button
          type="button"
          className="titlebar-button titlebar-close"
          aria-label="Close window"
          title="Close"
          onClick={() => void appWindow.close()}
        >
          <X size={15} strokeWidth={1.6} aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}
