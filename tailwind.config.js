/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // PoojaaBharat Brand Colors
        navy: {
          DEFAULT: '#00263E',
          50: '#f0f9ff',
          100: '#e0f2fe',
          200: '#bae6fd',
          300: '#7dd3fc',
          400: '#38bdf8',
          500: '#0ea5e9',
          600: '#00263E',
          700: '#0c4a6e',
          800: '#075985',
          900: '#0c4a6e',
        },
        baltic: {
          DEFAULT: '#2CD5C4',
          50: '#f0fdf9',
          100: '#ccfdf7',
          200: '#99f9ee',
          300: '#5eeee3',
          400: '#2CD5C4',
          500: '#14b8a6',
          600: '#0d9488',
          700: '#0f766e',
          800: '#115e59',
          900: '#134e4a',
        },
        sky: {
          DEFAULT: '#59CBE8',
          50: '#f0f9ff',
          100: '#e0f2fe',
          200: '#bae6fd',
          300: '#7dd3fc',
          400: '#59CBE8',
          500: '#0ea5e9',
          600: '#0284c7',
          700: '#0369a1',
          800: '#075985',
          900: '#0c4a6e',
        },
        coral: {
          DEFAULT: '#FA9370',
          50: '#fef2f2',
          100: '#fee2e2',
          200: '#fecaca',
          300: '#fca5a5',
          400: '#FA9370',
          500: '#ef4444',
          600: '#dc2626',
          700: '#b91c1c',
          800: '#991b1b',
          900: '#7f1d1d',
        },
        clear: {
          DEFAULT: '#99D6EA',
          50: '#f0f9ff',
          100: '#e0f2fe',
          200: '#99D6EA',
          300: '#7dd3fc',
          400: '#38bdf8',
          500: '#0ea5e9',
          600: '#0284c7',
          700: '#0369a1',
          800: '#075985',
          900: '#0c4a6e',
        },
        // Keep some existing colors for compatibility
        teal: {
          50: '#f0fdf9',
          100: '#ccfdf7',
          200: '#99f9ee',
          300: '#5eeee3',
          400: '#2CD5C4',
          500: '#14b8a6',
          600: '#2CD5C4', // Map to Baltic
          700: '#0f766e',
          800: '#115e59',
          900: '#134e4a',
        },
        rose: {
          50: '#fef2f2',
          100: '#fee2e2',
          200: '#fecaca',
          300: '#fca5a5',
          400: '#FA9370',
          500: '#FA9370', // Map to Coral
          600: '#FA9370', // Map to Coral
          700: '#b91c1c',
          800: '#991b1b',
          900: '#7f1d1d',
        },
        blue: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          200: '#bae6fd',
          300: '#7dd3fc',
          400: '#59CBE8',
          500: '#59CBE8', // Map to Sky
          600: '#59CBE8', // Map to Sky
          700: '#0369a1',
          800: '#075985',
          900: '#00263E', // Map to Navy
        }
      },
      fontFamily: {
        sans: ['"Helvetica Neue"', 'Helvetica', 'Arial', '"Segoe UI"', 'system-ui', '-apple-system', '"Noto Sans"', 'sans-serif'],
      },
      spacing: {
        '1': '4px',   // --pb-space-1
        '2': '8px',   // --pb-space-2
        '3': '12px',  // --pb-space-3
        '4': '16px',  // --pb-space-4
        '5': '24px',  // --pb-space-5
        '6': '32px',  // --pb-space-6
        '7': '40px',  // --pb-space-7
        '8': '56px',  // --pb-space-8
      },
      borderRadius: {
        'sm': '8px',  // --pb-radius-sm
        'md': '12px', // --pb-radius-md
        'lg': '16px', // --pb-radius-lg
        'full': '999px', // --pb-radius-pill
      },
      boxShadow: {
        'sm': '0 1px 2px rgba(0,0,0,0.06)',   // --pb-shadow-sm
        'md': '0 6px 16px rgba(0,0,0,0.08)',  // --pb-shadow-md
        'lg': '0 16px 40px rgba(0,0,0,0.10)', // --pb-shadow-lg
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
      }
    },
  },
  plugins: [],
};