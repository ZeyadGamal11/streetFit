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
          50: '#f8ffe5',
          100: '#eeffc2',
          200: '#e1ff8f',
          300: '#d1ff52',
          400: '#c5ff24',
          500: '#CCFF00', // Electric Neon Lime Green
          600: '#a3cc00',
          700: '#7a9900',
          800: '#526600',
          900: '#293300',
        },
        street: {
          100: '#3A3A3D',
          200: '#2A2A2D',
          900: '#1A1A1B', // Deep Matte Charcoal Gray
          950: '#101011',
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        heading: ['Oswald', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
