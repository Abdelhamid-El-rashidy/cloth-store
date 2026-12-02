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
          50: "#f6f6f5",
          100: "#e7e7e4",
          200: "#cfcfc9",
          300: "#adaca3",
          400: "#84837a",
          500: "#696860",
          600: "#53524c",
          700: "#44433f",
          800: "#3a3936",
          900: "#1c1b19",
          950: "#111110"
        },
        clay: {
          50: "#fbf6f1",
          100: "#f5e9dd",
          200: "#e9d0b8",
          300: "#dbb18a",
          400: "#cc8f5e",
          500: "#c07743",
          600: "#b26339",
          700: "#944d31",
          800: "#78402e",
          900: "#623629"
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
