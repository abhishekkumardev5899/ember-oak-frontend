/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['var(--font-playfair)', 'Georgia', 'serif'],
        body: ['var(--font-dm-sans)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-dm-mono)', 'monospace'],
      },
      colors: {
        cream: {
          50: '#fefdf8',
          100: '#fdf9ed',
          200: '#f9f0d0',
          300: '#f3e4a8',
        },
        espresso: {
          50: '#f7f3ef',
          100: '#ede3d7',
          200: '#d9c4ae',
          300: '#c09e80',
          400: '#a67c58',
          500: '#8b5e3c',
          600: '#6f4a2f',
          700: '#573924',
          800: '#40291a',
          900: '#2a1a10',
          950: '#1a0f09',
        },
        sage: {
          100: '#e8ede5',
          200: '#c8d8c0',
          300: '#a4be98',
          400: '#7fa370',
          500: '#5e884e',
        },
        gold: {
          400: '#d4a943',
          500: '#c49a32',
          600: '#a87e24',
        },
      },
      animation: {
        'slide-up': 'slideUp 0.4s ease-out',
        'fade-in': 'fadeIn 0.3s ease-out',
        'pulse-dot': 'pulseDot 2s infinite',
      },
      keyframes: {
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        pulseDot: {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.5', transform: 'scale(1.3)' },
        },
      },
    },
  },
  plugins: [],
};
