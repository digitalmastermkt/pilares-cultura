import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Tokens oficiais (5)
        ink: {
          950: "#0A0E1A", // fundo principal
          900: "#11162B",
          800: "#161B2C", // superficies elevadas
          700: "#1F2538", // bordas sutis
        },
        teal: {
          950: "#0F3735",
          900: "#15514E",
          800: "#1F6F6C",
          700: "#2A8B89",
          500: "#3A9E9C", // destaque principal
          300: "#6FCFCD", // hover
          100: "#B5E8E6",
        },
        paper: {
          50: "#F5F1EA", // texto principal
          100: "#E9E4D9",
          400: "#A0A4B0", // texto secundario / metadados
        },
        crimson: {
          600: "#D14343", // destrutivo
          500: "#E25D5D",
          700: "#A53232",
        },
        success: {
          500: "#3CC68C",
        },
      },
      fontFamily: {
        // mapeadas via next/font no layout.tsx -> CSS vars
        serif: ["var(--font-playfair)", "Playfair Display", "Georgia", "serif"],
        sans: ["var(--font-plex)", "IBM Plex Sans", "Inter", "system-ui", "sans-serif"],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
      borderRadius: {
        xl: "16px",
        "2xl": "20px",
      },
      boxShadow: {
        // sombras sutis para profundidade no dark
        soft: "0 1px 3px rgba(0,0,0,0.4)",
        elevated: "0 8px 24px rgba(0,0,0,0.5)",
        ring: "0 0 0 3px rgba(58,158,156,0.20)",
      },
      animation: {
        "fade-in": "fadeIn 300ms cubic-bezier(0.4,0,0.2,1)",
        "slide-up": "slideUp 400ms cubic-bezier(0.4,0,0.2,1)",
        "scale-in": "scaleIn 200ms cubic-bezier(0.4,0,0.2,1)",
        "live-pulse": "livePulse 1.5s ease-in-out infinite",
        shimmer: "shimmer 1.5s linear infinite",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(16px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        scaleIn: {
          "0%": { opacity: "0", transform: "scale(0.96)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
        livePulse: {
          "0%, 100%": { transform: "scale(1)", opacity: "1" },
          "50%": { transform: "scale(1.3)", opacity: "0.7" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      transitionTimingFunction: {
        "out-soft": "cubic-bezier(0.4, 0, 0.2, 1)",
      },
    },
  },
  plugins: [],
};

export default config;
