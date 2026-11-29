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
          950: "#0a1a2f",
          900: "#0b1f3a",
          800: "#122c4d",
          700: "#1b3a61",
        },
        accent: {
          500: "#f97316",
          600: "#ea6a0a",
        },
      },
    },
  },
  plugins: [],
};

export default config;
