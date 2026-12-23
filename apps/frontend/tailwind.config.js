/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx,ts,tsx}',
    './components/**/*.{js,jsx,ts,tsx}',
    './lib/**/*.{js,jsx,ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        garrafa: { DEFAULT: '#10302a', claro: '#1d4a40' },
        tinta: { DEFAULT: '#10251f', suave: '#4c5f58' },
        laranja: { DEFAULT: '#f47a1f', claro: '#ff9747' },
        cinza: { DEFAULT: '#f2f1ef', linha: '#d3d0cb' },
        erro: '#b3261e',
        certo: '#23733f',
      },
      fontFamily: {
        sans: ['var(--font-bricolage)', 'Segoe UI', 'Arial', 'sans-serif'],
      },
      maxWidth: {
        site: '1440px',
      },
    },
  },
  plugins: [],
};
