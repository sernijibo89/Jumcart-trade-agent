import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          950: "#081426",
          900: "#0b1f3a",
          800: "#122c4d",
          700: "#1b3a61",
          600: "#24497a",
        },
        gold: {
          100: "#f7ecd0",
          200: "#f0dcA6",
          300: "#e8cd7a",
          400: "#d9b64a",
          500: "#c9a227",
          600: "#a9861d",
          700: "#8a6d16",
        },
        accent: {
          400: "#d9b64a",
          500: "#c9a227",
          600: "#a9861d",
        },
      },
      fontFamily: {
        display: ["Georgia", "'Times New Roman'", "serif"],
        sans: [
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          '"Segoe UI"',
          "Roboto",
          "Helvetica",
          "Arial",
          "sans-serif",
        ],
      },
      boxShadow: {
        card: "0 10px 30px -12px rgba(11, 31, 58, 0.18)",
        lift: "0 18px 40px -16px rgba(11, 31, 58, 0.28)",
      },
    },
  },
  plugins: [],
};

export default config;
