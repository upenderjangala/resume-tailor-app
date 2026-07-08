import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eefdfb",
          100: "#d4f7f2",
          400: "#4fd1c5",
          500: "#2fb8ab",
          600: "#22968b",
        },
        accent: {
          400: "#f5b400",
          500: "#e2a300",
        },
        surface: {
          light: "#ffffff",
          dark: "#14161b",
          darkPanel: "#1e2128",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["IBM Plex Mono", "monospace"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(0,0,0,0.06), 0 8px 24px -8px rgba(0,0,0,0.12)",
      },
      backgroundImage: {
        "hero-gradient":
          "radial-gradient(ellipse at top left, rgba(79,209,197,0.18), transparent 55%), radial-gradient(ellipse at bottom right, rgba(245,180,0,0.14), transparent 55%)",
      },
    },
  },
  plugins: [],
};

export default config;
