/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          purple: '#4f46e5',
          dark: '#1e1b4b',
          light: '#e0e7ff'
        }
      }
    },
  },
  plugins: [],
}
