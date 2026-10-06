import { useCallback, useLayoutEffect, useMemo, useState, type ReactNode } from "react";
import { ThemeContext, type ResolvedTheme, type ThemePreference } from "./themeContext";

const storageKey = "coding-arena.theme";

function isThemePreference(value: string | null): value is ThemePreference {
  return value === "dark" || value === "light" || value === "system";
}

function readThemePreference(): ThemePreference {
  try {
    const saved = window.localStorage.getItem(storageKey);
    return isThemePreference(saved) ? saved : "system";
  } catch {
    return "system";
  }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemePreference>(readThemePreference);
  const [systemTheme, setSystemTheme] = useState<ResolvedTheme>(() =>
    window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark",
  );
  const resolvedTheme: ResolvedTheme = theme === "system" ? systemTheme : theme;

  const setTheme = useCallback((nextTheme: ThemePreference) => setThemeState(nextTheme), []);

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
      window.localStorage.setItem(storageKey, theme);
    } catch {
      // Theme selection remains active for this session without local storage.
    }

    if (theme !== "system") return;
    mediaQuery.addEventListener("change", applyTheme);
    return () => mediaQuery.removeEventListener("change", applyTheme);
  }, [theme]);

  const value = useMemo(
    () => ({ theme, resolvedTheme, setTheme }),
    [theme, resolvedTheme, setTheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
