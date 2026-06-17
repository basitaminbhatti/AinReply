/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './src/**/*.{ts,tsx,html}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#12b2e5',
          50: '#f0faff',
          100: '#e0f5fe',
          200: '#b9ecfe',
          300: '#7cddfb',
          400: '#38ccf7',
          500: '#12b2e5',
          600: '#0589bb',
          700: '#066e97',
          800: '#0a5c7c',
          900: '#0d4d67',
        },
        dark: {
          DEFAULT: '#0f1117',
          50: '#f8f9fa',
          100: '#1a1d27',
          200: '#141720',
          300: '#0f1117',
          400: '#0a0c12',
          500: '#06080e',
        },
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
      },
      backgroundImage: {
        'gradient-primary': 'linear-gradient(135deg, #12b2e5, #7c3aed)',
        'gradient-dark': 'linear-gradient(180deg, #1a1d27 0%, #0f1117 100%)',
      },
      animation: {
        'fade-in': 'fadeIn 0.2s ease',
        'slide-up': 'slideUp 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
        'shimmer': 'shimmer 1.5s infinite',
        'spin-slow': 'spin 2s linear infinite',
      },
    },
  },
  plugins: [],
  darkMode: 'class',
};
