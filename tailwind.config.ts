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
        void: "#0A0A0F",
        surface: "#12121A",
        elevated: "#1A1A2E",
        subtle: "#2A2A3C",
        muted: "#6B6B8D",
        dim: "#4A4A6A",
        "text-primary": "#E8E6F0",
        "text-bright": "#F4F2FF",
        accent: {
          DEFAULT: "#7C3AED",
          glow: "#8B5CF6",
          soft: "#C4B5FD",
          dim: "#6D28D9",
        },
        warm: "#F59E0B",
      },
      fontFamily: {
        heading: ['"Cormorant Garamond"', "Georgia", "serif"],
        body: ['"Inter"', "-apple-system", "sans-serif"],
      },
      fontSize: {
        hero: [
          "clamp(2.5rem, 2rem + 3vw, 4.5rem)",
          { lineHeight: "1.08", letterSpacing: "-0.03em" },
        ],
        "2xl-fluid": [
          "clamp(1.75rem, 1.4rem + 1.75vw, 3rem)",
          { lineHeight: "1.15", letterSpacing: "-0.02em" },
        ],
        "xl-fluid": [
          "clamp(1.25rem, 1rem + 1.25vw, 2rem)",
          { lineHeight: "1.25", letterSpacing: "-0.01em" },
        ],
        "dream": [
          "clamp(1.125rem, 1rem + 0.5vw, 1.375rem)",
          { lineHeight: "1.8", letterSpacing: "0.005em" },
        ],
      },
      boxShadow: {
        glass: "0 8px 32px rgba(0, 0, 0, 0.4)",
        glow: "0 0 40px rgba(124, 58, 237, 0.15)",
        "glow-sm": "0 0 20px rgba(124, 58, 237, 0.1)",
      },
      animation: {
        "fade-up": "fadeUp 0.6s cubic-bezier(0.22, 1, 0.36, 1) forwards",
        "fade-in": "fadeIn 0.4s cubic-bezier(0.22, 1, 0.36, 1) forwards",
        "pulse-slow": "pulseSlow 4s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        float: "float 6s ease-in-out infinite",
      },
      keyframes: {
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(16px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        pulseSlow: {
          "0%, 100%": { opacity: "0.4" },
          "50%": { opacity: "0.8" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
