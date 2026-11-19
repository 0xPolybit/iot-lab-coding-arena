import { createContext, useContext, useEffect, useId } from "react";
import type { TitleCrumb } from "./titleTrail.js";

export interface TitleTrailContextValue {
  /** The crumbs the title bar shows: a page's own trail, else the route's fallback. */
  crumbs: TitleCrumb[];
  setRouteTrail: (serialized: string) => void;
  setPageTrail: (owner: string, serialized: string) => void;
  clearPageTrail: (owner: string) => void;
}

const noop = () => undefined;

// Outside a provider (the fatal-error screen) the trail is empty and nothing is registered.
export const TitleTrailContext = createContext<TitleTrailContextValue>({
  crumbs: [],
  setRouteTrail: noop,
  setPageTrail: noop,
  clearPageTrail: noop,
});

export function useTitleCrumbs(): TitleCrumb[] {
  return useContext(TitleTrailContext).crumbs;
}

/**
 * Sets the route's fallback crumbs while the calling component is mounted. The trail is keyed by
 * its serialised value, so a new array with the same contents does not re-register it.
 */
export function useRouteTitleTrail(crumbs: TitleCrumb[]): void {
  const { setRouteTrail } = useContext(TitleTrailContext);
  const serialized = JSON.stringify(crumbs);
  useEffect(() => {
    setRouteTrail(serialized);
    return () => setRouteTrail("[]");
  }, [serialized, setRouteTrail]);
}

/** Registers a page's own crumbs until it unmounts. Pass null to register nothing. */
export function usePageTitleTrail(crumbs: TitleCrumb[] | null): void {
  const owner = useId();
  const { setPageTrail, clearPageTrail } = useContext(TitleTrailContext);
  const serialized = crumbs ? JSON.stringify(crumbs) : null;
  useEffect(() => {
    if (serialized === null) return undefined;
    setPageTrail(owner, serialized);
    return () => clearPageTrail(owner);
  }, [clearPageTrail, owner, serialized, setPageTrail]);
}
