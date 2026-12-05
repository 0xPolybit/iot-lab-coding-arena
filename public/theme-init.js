// Sets theme and density before first paint. Keys must match LOCAL_PREFERENCE_KEYS in
// src/features/settings/localPreferences.ts. External because the CSP blocks inline scripts.
(function () {
  try {
    let theme = localStorage.getItem("coding-arena.theme");
    if (theme !== "light" && theme !== "dark") {
      theme = window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
    }
    document.documentElement.dataset.theme = theme;
    document.documentElement.dataset.density =
      localStorage.getItem("coding-arena.density") === "compact" ? "compact" : "comfortable";
  } catch {
    // Storage can be blocked; the app sets the same values once it has loaded.
  }
})();
