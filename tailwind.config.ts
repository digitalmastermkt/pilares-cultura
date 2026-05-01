import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#7B3F00",
        "primary-dark": "#5A2D00",
        accent: "#D4A574",
        "accent-light": "#F4E4D0",
        cream: "#FAF3E7",
        paper: "#FFFCF7",
        ink: "#2C1810",
        muted: "#8B7355",
        success: "#2D6A4F",
      },
      fontFamily: {
        serif: ["Georgia", "Cambria", "serif"],
        sans: ["Helvetica", "Arial", "sans-serif"],
      },
      boxShadow: {
        soft: "0 2px 12px rgba(123, 63, 0, 0.08)",
        strong: "0 8px 32px rgba(123, 63, 0, 0.15)",
      },
      animation: {
        "fade-in": "fadeIn 0.4s ease",
        "slide-in": "slideIn 0.4s ease",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        slideIn: {
          "0%": { opacity: "0", transform: "translateX(-12px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
