/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: { DEFAULT: '#21845B', dark: '#12543C', fresh: '#EAF5ED', 50: '#F3FAF5', 100: '#EAF5ED', 200: '#CDE8D6', 300: '#9FD2B1', 500: '#21845B', 600: '#1B7350', 700: '#12543C' },
        accent: { DEFAULT: '#F39A35', light: '#FFF3E4', dark: '#D97E1A' },
        ink: '#25372E',
        canvas: '#F7FAF7',
      },
      fontFamily: {
        sans: ['"Inter"', '"Noto Sans Devanagari"', 'system-ui', 'sans-serif'],
        display: ['"Poppins"', '"Noto Sans Devanagari"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(18,84,60,0.04), 0 4px 16px rgba(18,84,60,0.06)',
        lift: '0 8px 30px rgba(18,84,60,0.12)',
      },
      keyframes: {
        fadeUp: { '0%': { opacity: '0', transform: 'translateY(8px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
      },
      animation: { fadeUp: 'fadeUp .35s ease-out both' },
    },
  },
  plugins: [],
};
