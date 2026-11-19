import { useEffect, useState } from "react";
import { Copy, Minus, Square, X } from "lucide-react";
import { getCurrentWindow } from "@tauri-apps/api/window";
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

  return (
    <header className="titlebar">
      <div className="titlebar-drag" data-tauri-drag-region="deep">
        <span className="titlebar-mark" aria-hidden="true">
          <BrandLogo />
        </span>
        <span className="titlebar-title">{APP_NAME}</span>
      </div>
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
