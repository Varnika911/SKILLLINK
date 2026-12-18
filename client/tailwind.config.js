/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Outfit', 'system-ui', 'sans-serif']
      },
      colors: {
        brand: {
          terracotta: '#A66A46',
          'terracotta-dark': '#8D5737',
          'terracotta-soft': '#FBF5F1',
          orange: '#F47C20',
          gold: '#F5B400',
          canvas: '#F9F8F6',
          stone: '#F4F3F1',
          border: '#E6E2DC'
        }
      }
    }
  },
  plugins: []
};
