import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        nevo: {
          50: "#FFF1F2",
          100: "#FFE4E6",
          200: "#FECDD3",
          300: "#FDA4AF",
          400: "#FB7185",
          500: "#EE2B38",
          600: "#D91E2A",
          700: "#B71622",
          800: "#99121D",
          900: "#7F111A",
          950: "#47070D",
        },
        brand: {
          DEFAULT: "#D91E2A",
          light: "#EE2B38",
          hover: "#B71622",
          dark: "#99121D",
          faint: "#FFF1F2",
        },
        gold: {
          DEFAULT: "#F59E0B",
          dark: "#D97706",
          soft: "#FEF3C7",
        },
      },
      fontFamily: {
        sans: ["var(--font-body)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "var(--font-body)", "system-ui", "sans-serif"],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "Monaco", "Consolas", "monospace"],
      },
      borderRadius: {
        brand: "0.625rem",
      },
      boxShadow: {
        card: "0 1px 2px 0 rgba(15, 23, 42, 0.04), 0 1px 3px 0 rgba(15, 23, 42, 0.03)",
        "card-hover": "0 8px 24px -6px rgba(15, 23, 42, 0.08), 0 2px 6px -1px rgba(15, 23, 42, 0.04)",
        "nevo-glow": "0 8px 24px -6px rgba(217, 30, 42, 0.35)",
      },
    },
  },
  plugins: [],
};

export default config;
