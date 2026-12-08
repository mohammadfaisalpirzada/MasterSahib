import type { Config } from "tailwindcss";

export default {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    // theme.ts holds the weekly menu-bar gradient classes; without this they are never generated
    "./src/lib/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "-apple-system", "sans-serif"],
        display: ["var(--font-jakarta)", "var(--font-inter)", "system-ui", "sans-serif"],
        urdu: [
          "'Jameel Noori Nastaleeq'",
          "'Noto Nastaliq Urdu'",
          "'Urdu Typesetting'",
          "'Alvi Nastaleeq'",
          "'Nafees Nastaleeq'",
          "serif",
        ],
      },
    },
  },
  plugins: [],
} satisfies Config;
