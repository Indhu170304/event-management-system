/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'primary-bg': '#F5F8F8',       
        'secondary-bg': '#EBF4FA',     
        'primary-accent': '#3993DD',   
        'secondary-accent': '#D81E5B',
        'text-dark': '#210124',        
        'light-bg': '#EBF0F4',
        'primary': '#8b5cf6',
        'ink': '#210124',
        'accent': '#C10555'
      },
      fontFamily: {
        sans: ['Poppins', 'sans-serif'],
      },
      animation: {
        'hue-rotate': 'hue-rotate 5s linear infinite',
      },
      keyframes: {
        'hue-rotate': {
          '0%': { filter: 'hue-rotate(0deg)' },
          '100%': { filter: 'hue-rotate(360deg)' },
        }
      },

    },
  },
  plugins: [],
}