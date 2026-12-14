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
          50: '#E9EFEA',
          100: '#D1DDD5',
          200: '#A8BFB0',
          300: '#7D9E89',
          400: '#587A65',
          500: '#3B4D42',   // Deep Forest Green — primary accent
          600: '#2A3B31',   // Darker Forest Green
          700: '#223028',
          800: '#1A251F',
          900: '#121A15',
          950: '#0B100D',
        },
        navy: {
          50: '#F4F6F4',
          100: '#E9EFEA',
          200: '#DCE3DE',
          300: '#B8C4BC',
          400: '#88998E',
          500: '#5C6E63',
          600: '#4A5A50',
          700: '#3B4D42',
          800: '#2A3B31',
          900: '#18221C',
          950: '#0F1612',
        },
        surface: {
          DEFAULT: '#F4F6F4',
          dark: '#F4F6F4',   // Crisp Botanical Paper base
          light: '#FFFFFF',
          card: '#FFFFFF',   // Card backgrounds
          hover: '#E9EFEA',
          edge: '#DCE3DE',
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
