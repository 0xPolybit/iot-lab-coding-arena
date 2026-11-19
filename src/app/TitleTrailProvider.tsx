import { useCallback, useMemo, useState, type ReactNode } from "react";
import type { TitleCrumb } from "./titleTrail.js";
import { TitleTrailContext, type TitleTrailContextValue } from "./titleTrailContext";

function parseCrumbs(serialized: string): TitleCrumb[] {
  try {
    const value: unknown = JSON.parse(serialized);
    return Array.isArray(value) ? (value as TitleCrumb[]) : [];
  } catch {
    return [];
  }
}

export function TitleTrailProvider({ children }: { children: ReactNode }) {
  const [routeSerialized, setRouteSerialized] = useState("[]");
  const [page, setPage] = useState<{ owner: string; serialized: string } | null>(null);

  const setRouteTrail = useCallback((serialized: string) => setRouteSerialized(serialized), []);
  // Owners let a page clear only its own trail, so an unmounting page cannot wipe a newer one.
  const setPageTrail = useCallback((owner: string, serialized: string) => {
    setPage((current) =>
      current?.owner === owner && current.serialized === serialized
        ? current
        : { owner, serialized },
    );
  }, []);
  const clearPageTrail = useCallback((owner: string) => {
    setPage((current) => (current?.owner === owner ? null : current));
  }, []);

  const serialized = page?.serialized ?? routeSerialized;
  const crumbs = useMemo(() => parseCrumbs(serialized), [serialized]);
  const value = useMemo<TitleTrailContextValue>(
    () => ({ crumbs, setRouteTrail, setPageTrail, clearPageTrail }),
    [clearPageTrail, crumbs, setPageTrail, setRouteTrail],
  );

  return <TitleTrailContext.Provider value={value}>{children}</TitleTrailContext.Provider>;
}
