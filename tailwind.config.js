/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./assets/js/**/*.js"],
  theme: {
    extend: {
      colors: {
        brandDark: '#0B0F17',
        brandCard: '#131B29',
        brandAccent: '#3B82F6',
        brandTeal: '#14B8A6',
        brandPurple: '#8B5CF6'
      },
      fontFamily: {
        arabic: ['"IBM Plex Sans Arabic"', 'sans-serif'],
        brandTitle: ['"Amiri"', 'serif'],
        english: ['"Montserrat"', 'sans-serif']
      }
    }
  },
  plugins: []
};
