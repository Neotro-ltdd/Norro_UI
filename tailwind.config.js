/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
    "./**/*.{razor,html,cshtml}"
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#fef6e6',
          100: '#fde8b8',
          200: '#fcd98a',
          300: '#fbc95c',
          400: '#f9b92e',
          500: '#F5A623',   // Norro QS Yellow/Orange Accent
          600: '#d4891a',
          700: '#a66b14',
          800: '#784e0f',
          900: '#4a3009',
          950: '#2d1d05',
        },
        navy: {
          50: '#e8ecf4',
          100: '#c5cfe3',
          200: '#9eafd0',
          300: '#768fbd',
          400: '#5777ae',
          500: '#395FA0',
          600: '#2d4d80',
          700: '#223b60',
          800: '#182940',
          900: '#0A1628',   // Norro QS Primary Navy
          950: '#050b14',
        },
        surface: {
          DEFAULT: '#0d1b2a',
          dark: '#080f1a',
          light: '#112240',
          card: '#0f1f35',
          hover: '#152a45',
          edge: '#1b3556',
        },
      },
      fontFamily: {
        sans: ['Poppins', 'Montserrat', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'glass': '0 4px 30px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.05)',
        'glow': '0 0 40px rgba(245, 166, 35, 0.12)',
        'glow-lg': '0 0 80px rgba(245, 166, 35, 0.18)',
        'card': '0 4px 24px rgba(0, 0, 0, 0.3)',
        'card-hover': '0 8px 40px rgba(245, 166, 35, 0.1)',
      },
      backgroundImage: {
        'dark-gradient': 'linear-gradient(135deg, #080f1a 0%, #0d1b2a 40%, #0a1628 70%, #060c14 100%)',
        'card-gradient': 'linear-gradient(135deg, rgba(15, 31, 53, 0.8) 0%, rgba(13, 27, 42, 0.6) 100%)',
        'glow-radial': 'radial-gradient(ellipse at 50% 30%, rgba(245, 166, 35, 0.06) 0%, transparent 70%)',
      },
      animation: {
        'twinkle': 'twinkle 4s ease-in-out infinite',
        'float': 'float 6s ease-in-out infinite',
        'glow-pulse': 'glow-pulse 3s ease-in-out infinite',
      },
      keyframes: {
        twinkle: {
          '0%, 100%': { opacity: '0.2' },
          '50%': { opacity: '0.7' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        'glow-pulse': {
          '0%, 100%': { opacity: '0.12' },
          '50%': { opacity: '0.25' },
        },
      },
    },
  },
  plugins: [],
}
