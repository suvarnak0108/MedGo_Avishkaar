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
        medgo: {
          teal: {
            DEFAULT: '#0D9488',
            dark: '#0F766E',
            light: '#14B8A6',
            50: '#F0FDFA',
            100: '#CCFBF1',
          },
          blue: {
            DEFAULT: '#2563EB',
            dark: '#1D4ED8',
            light: '#3B82F6',
            50: '#EFF6FF',
          },
          navy: '#0F172A',
          bg: '#F8FAFC',
          surface: '#FFFFFF',
          text: {
            primary: '#0F172A',
            secondary: '#64748B',
          },
          success: '#16A34A',
          warning: '#D97706',
          emergency: '#DC2626',
          border: '#E2E8F0',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
