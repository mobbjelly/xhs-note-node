/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        xhs: {
          red: '#ff2442',
          pink: '#fff0f3',
        }
      }
    },
  },
  plugins: [],
}

