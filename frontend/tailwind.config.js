/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        emeraldBrand: {
          DEFAULT: '#16A878',
          dark: '#064E3B',
          deep: '#052E25',
          tint: '#E8F7F1',
        },
        fintech: {
          bg: '#F6FBF8',
          card: '#FFFFFF',
          text: '#142B36',
          muted: '#64748B',
          border: '#E5EDE9',
          income: '#16A878',
          expense: '#EF6461',
          warning: '#F59E0B',
          darkBg: '#052E25',
          darkCard: '#08382D',
          darkBorder: '#134B3E',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        outfit: ['"Plus Jakarta Sans"', 'Outfit', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
};
