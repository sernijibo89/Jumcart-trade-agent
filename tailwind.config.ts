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
          950: "#030812",
          900: "#050b18",
          800: "#0a1830",
          700: "#10264a",
          600: "#17335f",
        },
        gold: {
          100: "#fbf0d3",
          200: "#f6e2a8",
          300: "#efcf6e",
          400: "#e9c04a",
          500: "#e3b341",
          600: "#c79a2e",
          700: "#a67c22",
        },
        accent: {
          400: "#e9c04a",
          500: "#e3b341",
          600: "#c79a2e",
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
