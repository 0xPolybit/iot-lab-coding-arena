import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        background: "rgb(var(--app-background-rgb) / <alpha-value>)",
        panel: "rgb(var(--app-panel-rgb) / <alpha-value>)",
        raised: "rgb(var(--app-raised-rgb) / <alpha-value>)",
        line: "rgb(var(--app-line-rgb) / <alpha-value>)",
        "line-strong": "rgb(var(--app-line-strong-rgb) / <alpha-value>)",
        copy: "rgb(var(--app-copy-rgb) / <alpha-value>)",
        muted: "rgb(var(--app-muted-rgb) / <alpha-value>)",
        faint: "rgb(var(--app-faint-rgb) / <alpha-value>)",
        ink: "rgb(var(--app-ink-rgb) / <alpha-value>)",
        signal: "rgb(var(--app-signal-rgb) / <alpha-value>)",
        "signal-strong": "rgb(var(--app-signal-strong-rgb) / <alpha-value>)",
        "signal-fill": "rgb(var(--app-signal-fill-rgb) / <alpha-value>)",
        "signal-fill-strong": "rgb(var(--app-signal-fill-strong-rgb) / <alpha-value>)",
        amber: "rgb(var(--app-amber-rgb) / <alpha-value>)",
        danger: "rgb(var(--app-danger-rgb) / <alpha-value>)",
        blue: "rgb(var(--app-blue-rgb) / <alpha-value>)",
      },
      fontFamily: {
        sans: ["Inter", "sans-serif"],
        mono: ["IBM Plex Mono", "monospace"],
      },
    },
  },
  plugins: [],
} satisfies Config;
