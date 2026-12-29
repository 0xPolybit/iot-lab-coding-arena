import { isTauri } from "@tauri-apps/api/core";
import { getCurrent, onOpenUrl } from "@tauri-apps/plugin-deep-link";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { desktopProblemPath, desktopProblemUrl } from "./desktopProblemUrl";

export function requestDesktopProblem(path: string) {
  const url = desktopProblemUrl(path);
  if (!isTauri() && url) window.location.assign(url);
}

export function useDesktopProblemNavigation(ready: boolean) {
  const [pending, setPending] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!isTauri()) return;
    let active = true;
    let unlisten: (() => void) | undefined;
    function receive(urls: string[] | null) {
      if (!active) return;
      const problem = urls?.map(desktopProblemPath).find(Boolean);
      if (problem) setPending(problem);
    }
    void onOpenUrl(receive)
      .then((dispose) => {
        if (!active) return dispose();
        unlisten = dispose;
        return getCurrent().then(receive);
      })
      .catch((error: unknown) => console.error("Could not read desktop problem links", error));
    return () => {
      active = false;
      unlisten?.();
    };
  }, []);

  useEffect(() => {
    if (ready && pending) {
      void navigate(pending, { replace: true });
      setPending(null);
    }
  }, [navigate, pending, ready]);
}
