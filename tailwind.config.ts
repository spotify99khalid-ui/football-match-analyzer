import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    container: {
      center: true,
      padding: "1rem",
      screens: { "2xl": "1400px" },
    },
    extend: {
      fontFamily: {
        display: ["var(--font-almarai)", "sans-serif"],
        body: ["var(--font-tajawal)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      colors: {
        pitch: {
          950: "#06120D",
          900: "#0B1F17",
          800: "#12301F",
          700: "#1B4332",
          600: "#245A3F",
          500: "#2F7A55",
        },
        flood: {
          400: "#FBCB63",
          500: "#F4B740",
          600: "#DA9E2C",
        },
        chalk: {
          50: "#F7F8F5",
          100: "#EDEFE9",
          200: "#D9DCD1",
        },
        night: {
          950: "#060A10",
          900: "#0D1B2A",
          800: "#132436",
        },
        danger: "#E63946",
        win: "#2F9E6E",
        draw: "#F4B740",
        loss: "#E4572E",
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      backgroundImage: {
        "stadium-glow":
          "radial-gradient(120% 120% at 50% -10%, rgba(244,183,64,0.15) 0%, rgba(11,31,23,0) 60%)",
        "turf-lines":
          "repeating-linear-gradient(90deg, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 1px, transparent 1px, transparent 64px)",
      },
      keyframes: {
        sweep: {
          "0%": { transform: "translateX(-120%)" },
          "100%": { transform: "translateX(120%)" },
        },
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        pulse-slow: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.6" },
        },
      },
      animation: {
        sweep: "sweep 2.4s ease-in-out infinite",
        "fade-up": "fade-up 0.5s ease-out both",
        "pulse-slow": "pulse-slow 2.5s ease-in-out infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;
