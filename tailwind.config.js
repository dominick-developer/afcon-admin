/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: '#07824F',
          dark: '#10233F',
          accent: '#E8B949',
          danger: '#C44F4F',
          warning: '#D98A28',
        },
      },
    },
  },
  plugins: [],
};
