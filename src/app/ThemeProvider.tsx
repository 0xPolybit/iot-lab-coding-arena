import { useCallback, useLayoutEffect, useMemo, useState, type ReactNode } from "react";
import { ThemeContext, type ResolvedTheme, type ThemePreference } from "./themeContext";
import {
  LOCAL_PREFERENCE_KEYS,
  readDisplayDensity,
  saveDisplayDensity,
  type DisplayDensity,
} from "../features/settings/localPreferences";

function isThemePreference(value: string | null): value is ThemePreference {
  return value === "dark" || value === "light" || value === "system";
}

function readThemePreference(): ThemePreference {
  try {
    const saved = window.localStorage.getItem(LOCAL_PREFERENCE_KEYS.theme);
    return isThemePreference(saved) ? saved : "system";
  } catch {
    return "system";
  }
}

function useDisplayFlag(key: "contrast" | "reduceMotion") {
  const [enabled, setEnabled] = useState(() => {
    try {
      return localStorage.getItem(LOCAL_PREFERENCE_KEYS[key]) === "true";
    } catch {
      return false;
    }
  });
  useLayoutEffect(() => {
    document.documentElement.dataset[key] = String(enabled);
    try {
      localStorage.setItem(LOCAL_PREFERENCE_KEYS[key], String(enabled));
    } catch {
      /* Keep the choice for this session. */
    }
  }, [enabled, key]);
  return [enabled, setEnabled] as const;
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [contrast, setContrast] = useDisplayFlag("contrast");
  const [reduceMotion, setReduceMotion] = useDisplayFlag("reduceMotion");
  const [theme, setThemeState] = useState<ThemePreference>(readThemePreference);
  const [density, setDensityState] = useState<DisplayDensity>(readDisplayDensity);
  const [systemTheme, setSystemTheme] = useState<ResolvedTheme>(() =>
    window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark",
  );
  const resolvedTheme: ResolvedTheme = theme === "system" ? systemTheme : theme;

  const setTheme = useCallback((nextTheme: ThemePreference) => setThemeState(nextTheme), []);
  const setDensity = useCallback((nextDensity: DisplayDensity) => {
    setDensityState(nextDensity);
    saveDisplayDensity(nextDensity);
  }, []);

  useLayoutEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-color-scheme: light)");
    const applyTheme = () => {
      const nextSystemTheme = mediaQuery.matches ? "light" : "dark";
      if (theme === "system") setSystemTheme(nextSystemTheme);
      const nextResolvedTheme = theme === "system" ? nextSystemTheme : theme;
      document.documentElement.dataset.theme = nextResolvedTheme;
    };

    applyTheme();
    try {
      window.localStorage.setItem(LOCAL_PREFERENCE_KEYS.theme, theme);
    } catch {
      // Theme selection remains active for this session without local storage.
    }

    if (theme !== "system") return;
    mediaQuery.addEventListener("change", applyTheme);
    return () => mediaQuery.removeEventListener("change", applyTheme);
  }, [theme]);

  useLayoutEffect(() => {
    document.documentElement.dataset.density = density;
    saveDisplayDensity(density);
  }, [density]);

  const value = useMemo(
    () => ({
      contrast,
      setContrast,
      reduceMotion,
      setReduceMotion,
      theme,
      resolvedTheme,
      setTheme,
      density,
      setDensity,
    }),
    [
      contrast,
      setContrast,
      reduceMotion,
      setReduceMotion,
      theme,
      resolvedTheme,
      setTheme,
      density,
      setDensity,
    ],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
