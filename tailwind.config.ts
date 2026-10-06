import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        background: "#101317",
        panel: "#161c21",
        raised: "#1d252b",
        line: "#2b363d",
        "line-strong": "#3a4a52",
        copy: "#e5edee",
        muted: "#a1adb2",
        faint: "#849198",
        ink: "#111a18",
        signal: "#7ce0b7",
        "signal-strong": "#a0efcf",
        amber: "#f3bf75",
        danger: "#ff8585",
        blue: "#83baff",
      },
      fontFamily: {
        sans: ["Inter", "sans-serif"],
        mono: ["IBM Plex Mono", "monospace"],
      },
    },
  },
  plugins: [],
} satisfies Config;
