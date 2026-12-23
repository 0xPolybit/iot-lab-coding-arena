import type { Config } from "tailwindcss";

export default {
  darkMode: ["selector", '[data-theme="dark"]'],
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        canvas: "rgb(var(--bench-canvas) / <alpha-value>)",
        shell: "rgb(var(--bench-shell) / <alpha-value>)",
        surface: "rgb(var(--bench-surface) / <alpha-value>)",
        control: "rgb(var(--bench-control) / <alpha-value>)",
        raised: "rgb(var(--bench-raised) / <alpha-value>)",
        active: "rgb(var(--bench-active) / <alpha-value>)",
        line: "rgb(var(--bench-line) / <alpha-value>)",
        "line-strong": "rgb(var(--bench-line-strong) / <alpha-value>)",
        copy: "rgb(var(--bench-copy) / <alpha-value>)",
        muted: "rgb(var(--bench-muted) / <alpha-value>)",
        faint: "rgb(var(--bench-faint) / <alpha-value>)",
        inverse: "rgb(var(--bench-inverse) / <alpha-value>)",
        "inverse-hover": "rgb(var(--bench-inverse-hover) / <alpha-value>)",
        "on-inverse": "rgb(var(--bench-on-inverse) / <alpha-value>)",
        "on-accent": "rgb(var(--bench-on-accent) / <alpha-value>)",
        focus: "rgb(var(--bench-focus) / <alpha-value>)",
        selection: "rgb(var(--bench-selection) / <alpha-value>)",
        scrim: "rgb(var(--bench-scrim) / <alpha-value>)",
      },
      backgroundImage: {
        accent: "var(--bench-accent)",
      },
      fontFamily: {
        sans: ["Inter Variable", "sans-serif"],
        mono: ["IBM Plex Mono", "monospace"],
      },
    },
  },
  plugins: [],
} satisfies Config;
