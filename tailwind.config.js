/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: '#006B3F',
          dark: '#004D2C',
          accent: '#FFD100',
          danger: '#C62828',
          warning: '#F57C00',
        },
      },
    },
  },
  plugins: [],
};
