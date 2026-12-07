import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          50: "#FDF7F5",
          100: "#F9ECE5",
          200: "#F0D9D2",
          300: "#DDB9AE",
          400: "#C48E82",
          500: "#A45A4D",
          600: "#8A2F22",
          700: "#7A1F14",
          800: "#7A1F14",
          900: "#68150A",
          950: "#3D0D07"
        },
        clay: {
          50: "#FDF7F5",
          100: "#F9ECE5",
          200: "#F2DCD4",
          300: "#E3BEB2",
          400: "#C98D7D",
          500: "#A95C4B",
          600: "#8A2F22",
          700: "#68150A",
          800: "#541109",
          900: "#3D0D07"
        },
        sage: {
          50: "#f4f7f2",
          100: "#e5eddf",
          200: "#ccdcc2",
          300: "#a8c29b",
          400: "#7fa36f",
          500: "#5f8750",
          600: "#4a6c3e",
          700: "#3b5533",
          800: "#31452c",
          900: "#2a3a26"
        }
      },
      fontFamily: {
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "Georgia", "serif"]
      },
      boxShadow: {
        soft: "0 2px 8px -2px rgba(28,27,25,0.08), 0 12px 32px -12px rgba(28,27,25,0.12)"
      }
    }
  },
  plugins: []
};

export default config;
