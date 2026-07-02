/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'sans-serif'],
        serif: ['"Playfair Display"', 'serif'],
      },
      colors: {
        'matte-black': '#0A0A0A',
        'luxury-black': '#121212',
        'warm-white': '#FDFBF7',
        'sand-light': '#F7F5F0',
        'sand-dark': '#EFECE6',
        'charcoal': '#1F1F1F',
        'stone-grey': '#8E8D8A',
        'soft-gold': '#D4AF37',
        'soft-gold-hover': '#C5A880',
      },
    },
  },
  plugins: [],
}
