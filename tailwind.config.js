/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        primary: {
          50: "#eef3f9",
          100: "#d5e2ef",
          200: "#aac5df",
          300: "#74a3cb",
          400: "#487fb3",
          500: "#2e6398",
          600: "#244e7a",
          700: "#1e3f62",
          800: "#1b3552",
          900: "#192e46",
          950: "#111e30",
        },
        accent: {
          success: "#10b981",
          warning: "#f59e0b",
          danger: "#ef4444",
          info: "#3b82f6",
        },
      },
      fontFamily: {
        sans: [
          '"PingFang SC"',
          '"Microsoft YaHei"',
          "system-ui",
          "-apple-system",
          "sans-serif",
        ],
        serif: ['"Noto Serif SC"', "Georgia", "serif"],
      },
      boxShadow: {
        card: "0 1px 3px rgba(17,30,48,0.06), 0 1px 2px rgba(17,30,48,0.04)",
        "card-hover":
          "0 10px 30px rgba(17,30,48,0.08), 0 4px 10px rgba(17,30,48,0.04)",
      },
      animation: {
        "fade-in-up": "fadeInUp 0.5s ease-out both",
        "pulse-ring": "pulseRing 1.5s ease-out infinite",
      },
      keyframes: {
        fadeInUp: {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        pulseRing: {
          "0%": { transform: "scale(0.9)", opacity: "0.7" },
          "100%": { transform: "scale(1.4)", opacity: "0" },
        },
      },
    },
  },
  plugins: [],
};
