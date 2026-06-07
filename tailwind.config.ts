import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./data/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Noto Sans", "Segoe UI", "Roboto", "Arial", "Helvetica", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      colors: {
        ink: "#111827",
        navy: "#0b1f3a",
        coast: "#0f766e",
        lagoon: "#1d4ed8",
        safety: "#c2410c",
        paper: "#f8fafc",
        mist: "#eff6ff",
      },
      boxShadow: {
        soft: "0 18px 48px rgba(15, 23, 42, 0.12)",
        glow: "0 18px 44px rgba(29, 78, 216, 0.16)",
      },
    },
  },
  plugins: [],
};
export default config;
