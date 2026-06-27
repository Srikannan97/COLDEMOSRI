/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50:  '#FFF0F3',
          100: '#FFE0E8',
          200: '#FFC2D2',
          300: '#FF9DB5',
          400: '#F46D8A',
          500: '#E8395C',
          600: '#C73659',
          700: '#A32B4A',
          800: '#80223B',
          900: '#5C1A2D',
        },
        gold: {
          50:  '#FFFBF0',
          100: '#FFF3D0',
          200: '#FFE49E',
          300: '#FFD166',
          400: '#FFC233',
          500: '#D4A017',
          600: '#A87D10',
        },
        teal: {
          50:  '#E8F8F6',
          100: '#C5EEEA',
          200: '#8CDDD6',
          300: '#4ECBBE',
          400: '#2AB5A7',
          500: '#2A9D8F',
          600: '#227F73',
        },
        cream: {
          50:  '#FFFEF9',
          100: '#FDF6F0',
          200: '#FAE9DC',
          300: '#F5D5C0',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['"Playfair Display"', 'Georgia', 'serif'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 6s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-12px)' },
        },
      },
    },
  },
  plugins: [],
}
