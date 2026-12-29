/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: 'var(--color-primary, #0F2744)',
          50: '#F0F4F8',
          100: '#D9E2EC',
          700: '#1A3B66',
          800: '#143054',
          900: '#0F2744',
          950: '#09192D',
        },
        gold: {
          DEFAULT: 'var(--color-secondary, #C8962E)',
          50: '#FDF8EC',
          100: '#F9ECC8',
          400: '#DFB04C',
          500: '#C8962E',
          600: '#A97B1E',
        },
        surface: '#F8FAFC',
      },
      fontFamily: {
        sans: ['"Roboto Variable"', '"Roboto"', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Roboto Variable"', '"Roboto"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        card: '0 10px 30px -10px rgba(15, 39, 68, 0.10)',
        elevated: '0 20px 45px -15px rgba(15, 39, 68, 0.18)',
      },
    },
  },
  plugins: [],
};
