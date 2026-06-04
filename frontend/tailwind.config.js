// ============================================================
// FILE: frontend/tailwind.config.js
// ============================================================
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: '#7C3AED', light: '#A78BFA', dark: '#5B21B6' },
        accent:  { DEFAULT: '#F59E0B', light: '#FCD34D', dark: '#D97706' },
        dark:    { DEFAULT: '#0F0C29', card: '#1a1740', border: '#2d2b55' },
      },
      fontFamily: { sans: ['Inter', 'sans-serif'] },
      animation: {
        'gradient-x': 'gradient-x 4s ease infinite',
        'float': 'float 3s ease-in-out infinite',
        'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
      },
      keyframes: {
        'gradient-x': {
          '0%,100%': { 'background-position': '0% 50%' },
          '50%': { 'background-position': '100% 50%' },
        },
        float: {
          '0%,100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        'pulse-glow': {
          '0%,100%': { 'box-shadow': '0 0 20px rgba(124,58,237,0.4)' },
          '50%': { 'box-shadow': '0 0 40px rgba(124,58,237,0.8)' },
        },
      },
    },
  },
  plugins: [],
}
