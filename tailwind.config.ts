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
        dream: {
          bg: "#0a0b14",
          surface: "#12131f",
          card: "#181a2a",
          border: "#252840",
          purple: "#8b5cf6",
          "purple-dim": "#6d46c8",
          teal: "#2dd4bf",
          "teal-dim": "#14b8a6",
          amber: "#f59e0b",
          "amber-dim": "#d97706",
          text: "#e2e8f0",
          muted: "#94a3b8",
          faint: "#475569",
        },
      },
      fontFamily: {
        dream: ['"Cormorant Garamond"', "Georgia", "serif"],
        ui: ['"DM Sans"', "system-ui", "sans-serif"],
      },
      animation: {
        breathe: "breathe 4s ease-in-out infinite",
        float: "float 6s ease-in-out infinite",
        "float-slow": "float 8s ease-in-out infinite",
        "float-slower": "float 10s ease-in-out infinite",
        "fade-in": "fadeIn 0.8s ease-out forwards",
        "fade-in-up": "fadeInUp 0.8s ease-out forwards",
        grain: "grain 0.5s steps(1) infinite",
        shimmer: "shimmer 3s ease-in-out infinite",
        "drift-1": "drift1 12s ease-in-out infinite",
        "drift-2": "drift2 15s ease-in-out infinite",
        "drift-3": "drift3 10s ease-in-out infinite",
      },
      keyframes: {
        breathe: {
          "0%, 100%": { transform: "scale(1)", opacity: "0.9" },
          "50%": { transform: "scale(1.05)", opacity: "1" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-10px)" },
        },
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        fadeInUp: {
          "0%": { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        grain: {
          "0%, 100%": { transform: "translate(0, 0)" },
          "10%": { transform: "translate(-5%, -10%)" },
          "20%": { transform: "translate(-15%, 5%)" },
          "30%": { transform: "translate(7%, -25%)" },
          "40%": { transform: "translate(-5%, 25%)" },
          "50%": { transform: "translate(-15%, 10%)" },
          "60%": { transform: "translate(15%, 0%)" },
          "70%": { transform: "translate(0%, 15%)" },
          "80%": { transform: "translate(3%, 35%)" },
          "90%": { transform: "translate(-10%, 10%)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        drift1: {
          "0%, 100%": { transform: "translate(0, 0) rotate(0deg)" },
          "33%": { transform: "translate(10px, -15px) rotate(2deg)" },
          "66%": { transform: "translate(-8px, 8px) rotate(-1deg)" },
        },
        drift2: {
          "0%, 100%": { transform: "translate(0, 0) rotate(0deg)" },
          "33%": { transform: "translate(-12px, 10px) rotate(-2deg)" },
          "66%": { transform: "translate(6px, -12px) rotate(1deg)" },
        },
        drift3: {
          "0%, 100%": { transform: "translate(0, 0)" },
          "50%": { transform: "translate(8px, -8px)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
