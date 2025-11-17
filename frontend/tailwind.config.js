/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'aqua': {
          50: '#e8f4f8',
          100: '#d1e9f1',
          200: '#a3d3e3',
          300: '#75bdd5',
          400: '#47a7c7',
          500: '#1991b9',
          600: '#147494',
          700: '#0f576f',
          800: '#0a3a4a',
          900: '#051d25',
        }
      }
    },
  },
  plugins: [],
}

