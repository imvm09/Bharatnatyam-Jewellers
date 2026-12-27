/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        maroon: {
          DEFAULT: '#4A0E17',
          light: '#6B1825',
          dark: '#32080E',
        },
        emerald: {
          royal: '#0B3B2E',
          light: '#145946',
        },
        gold: {
          DEFAULT: '#D4AF37',
          champagne: '#C5A059',
          light: '#E8D5A3',
          pale: '#F5EDD8',
        },
        ivory: {
          DEFAULT: '#FAF9F6',
          warm: '#F3EFE6',
          dark: '#E8E1D3',
        },
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        display: ['"Cinzel"', '"Playfair Display"', 'serif'],
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        luxury: '0 10px 40px -10px rgba(74, 14, 23, 0.12)',
        gold: '0 4px 20px rgba(212, 175, 55, 0.25)',
      },
      animation: {
        'fade-in': 'fadeIn 0.7s ease-out forwards',
        'fade-in-up': 'fadeInUp 0.8s ease-out forwards',
        shimmer: 'shimmer 2.5s linear infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        fadeInUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
    },
  },
  plugins: [],
};
