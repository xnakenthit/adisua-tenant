/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        adisua: {
          dark: '#0f172a',
          primary: '#1e3a8a',
          accent: '#d97706',
          gold: '#f59e0b',
        }
      }
    },
  },
  plugins: [],
}
