import type { Config } from "tailwindcss";

/**
 * Tailwind CSS Configuration for AEGIS
 *
 * DESIGN TOKENS:
 * All custom colors, effects, and utilities are defined here.
 * Use these token names in your className props instead of hardcoding hex values.
 *
 * Example: bg-neon-cyan instead of bg-[#00f0ff]
 */
const config: Config = {
  content: ["./index.html", "./src/**/*.{ts,tsx,js,jsx}"],
  theme: {
    extend: {
      /* ── Custom Colors ── */
      colors: {
        // Primary neon accents
        "neon-cyan": "#00f0ff",
        "electric-purple": "#8b5cf6",
        "magenta-pink": "#ec4899",

        // Status colors
        "neon-green": "#22c55e",
        "amber-warning": "#f59e0b",
        "red-critical": "#ef4444",

        // Surface / background colors
        "surface-dark": "#0a0a0f",
        "surface-card": "rgba(255, 255, 255, 0.05)",
        "surface-hover": "rgba(255, 255, 255, 0.08)",
        "surface-border": "rgba(255, 255, 255, 0.10)",
      },

      /* ── Fonts ── */
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },

      /* ── Glassmorphism blur values ── */
      backdropBlur: {
        glass: "16px",
      },

      /* ── Glow / box-shadow effects ── */
      boxShadow: {
        "glow-cyan": "0 0 20px rgba(0, 240, 255, 0.15)",
        "glow-purple": "0 0 20px rgba(139, 92, 246, 0.15)",
        "glow-pink": "0 0 20px rgba(236, 72, 153, 0.15)",
        "glow-green": "0 0 20px rgba(34, 197, 94, 0.15)",
        "glow-red": "0 0 20px rgba(239, 68, 68, 0.15)",
      },

      /* ── Animations ── */
      animation: {
        "pulse-slow": "pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "float": "float 6s ease-in-out infinite",
        "glow": "glow 2s ease-in-out infinite alternate",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-20px)" },
        },
        glow: {
          "0%": { opacity: "0.4" },
          "100%": { opacity: "1" },
        },
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;
