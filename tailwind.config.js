/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        priority: {
          high: {
            bg: '#FEE2E2',
            accent: '#EF4444',
            dark: '#7F1D1D',
            darkBg: '#451A1A',
          },
          medium: {
            bg: '#FEF3C7',
            accent: '#F59E0B',
            dark: '#78350F',
            darkBg: '#452A0A',
          },
          low: {
            bg: '#DBEAFE',
            accent: '#3B82F6',
            dark: '#1E3A5F',
            darkBg: '#1A2744',
          },
        },
        surface: {
          DEFAULT: '#FFFFFF',
          dark: '#1E293B',
        },
        background: {
          DEFAULT: '#F1F5F9',
          dark: '#0F172A',
        },
      },
    },
  },
  plugins: [],
};
