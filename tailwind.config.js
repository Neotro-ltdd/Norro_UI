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
          50: '#e6f7f1',
          100: '#b3e8d8',
          200: '#80d9bf',
          300: '#4dcaa6',
          400: '#5DCAA5',   // Lighter Teal — secondary highlights
          500: '#1D9E75',   // Primary Teal — accent
          600: '#178A63',   // Darker Teal
          700: '#117050',
          800: '#0b573d',
          900: '#063d2a',
          950: '#032418',
        },
        navy: {
          50: '#d9dee8',
          100: '#b3bdce',
          200: '#8d9cb4',
          300: '#677b9a',
          400: '#4b6386',
          500: '#2f4b72',
          600: '#263c5b',
          700: '#1c2d44',
          800: '#131e2d',
          900: '#0B1220',   // Charcoal Primary — bluer, less generic
          950: '#060910',
        },
        surface: {
          DEFAULT: '#0e1726',
          dark: '#0B1220',   // Bluer charcoal base
          light: '#151f33',
          card: '#111A2B',   // Card backgrounds
          hover: '#182640',
          edge: '#243352',
        },
      },
      fontFamily: {
        sans: ['Poppins', 'Montserrat', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'glass': '0 4px 30px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.04)',
        'glow': '0 0 40px rgba(29, 158, 117, 0.12)',
        'glow-lg': '0 0 80px rgba(29, 158, 117, 0.18)',
        'card': '0 4px 24px rgba(0, 0, 0, 0.35)',
        'card-hover': '0 8px 40px rgba(29, 158, 117, 0.1)',
      },
      backgroundImage: {
        'dark-gradient': 'linear-gradient(135deg, #0B1220 0%, #0e1726 40%, #0B1220 70%, #080d16 100%)',
        'card-gradient': 'linear-gradient(135deg, rgba(17, 26, 43, 0.8) 0%, rgba(14, 23, 38, 0.6) 100%)',
        'glow-radial': 'radial-gradient(ellipse at 50% 30%, rgba(29, 158, 117, 0.06) 0%, transparent 70%)',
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
