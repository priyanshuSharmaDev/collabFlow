import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        background: "#F8FAFC",
        surface: "#FFFFFF",
        primary: "#2563EB",
        "primary-hover": "#1D4ED8",
        accent: "#7C3AED",
        ink: "#0F172A",
        muted: "#475569",
        border: "#E2E8F0",
        success: "#16A34A",
        warning: "#D97706",
        error: "#DC2626"
      }
    }
  },
  plugins: []
} satisfies Config;
