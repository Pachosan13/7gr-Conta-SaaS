/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        bean: '#2B2B29',
        sand: '#E5DCCF',
        off: '#F5F1EA',
        accent: '#A9CAEE',
        slate7g: '#4F5860',
      },
    },
  },
  plugins: [],
};