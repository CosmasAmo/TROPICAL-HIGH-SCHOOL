/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          50: '#f2f8f4',
          100: '#e0efe5',
          200: '#c2decd',
          300: '#96c5aa',
          400: '#63a680',
          500: '#408a61',
          600: '#2e6f4c',
          700: '#25583e',
          800: '#1e4733',
          900: '#193b2b',
          950: '#0b2118',
        },
        leaf: {
          50: '#f3faf4',
          100: '#e3f4e6',
          200: '#c7e8cf',
          300: '#9bd4ab',
          400: '#67b87e',
          500: '#429b5d',
          600: '#2f7e48',
          700: '#27643c',
          800: '#225032',
          900: '#1d422b',
        },
        gold: {
          50: '#fcf9ec',
          100: '#f8f0cd',
          200: '#f0df97',
          300: '#e6c85b',
          400: '#d9b237',
          500: '#c9a227',
          600: '#a97e1e',
          700: '#875d1c',
          800: '#714b1f',
          900: '#613f20',
        },
        cream: '#fbf9f3',
        parchment: '#f4efe3',
        ink: '#15241c',
        mist: '#eef2ec',
      },
      fontFamily: {
        display: ['Newsreader', 'Georgia', 'Cambria', 'serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 20px 60px -32px rgba(16, 46, 32, 0.35)',
        lift: '0 28px 70px -30px rgba(12, 42, 28, 0.42)',
        inset: 'inset 0 1px 0 rgba(255,255,255,0.65)',
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.75rem',
      },
      maxWidth: {
        prose: '68ch',
      },
      transitionTimingFunction: {
        editorial: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        },
      },
      animation: {
        float: 'float 7s ease-in-out infinite',
        shimmer: 'shimmer 1.8s infinite',
      },
    },
  },
  plugins: [],
};
