/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        kiro: {
          bg: 'rgb(var(--kiro-bg) / <alpha-value>)',
          surface: 'rgb(var(--kiro-surface) / <alpha-value>)',
          card: 'rgb(var(--kiro-card) / <alpha-value>)',
          border: 'rgb(var(--kiro-border) / <alpha-value>)',
          accent: 'rgb(var(--kiro-accent) / <alpha-value>)',
          'accent-light': 'rgb(var(--kiro-accent-light) / <alpha-value>)',
          pink: 'rgb(var(--kiro-pink) / <alpha-value>)',
          cyan: 'rgb(var(--kiro-cyan) / <alpha-value>)',
          gold: 'rgb(var(--kiro-gold) / <alpha-value>)',
          text: 'rgb(var(--kiro-text) / <alpha-value>)',
          muted: 'rgb(var(--kiro-muted) / <alpha-value>)',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Space Grotesk', 'Inter', 'sans-serif'],
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'float-slow': 'float 8s ease-in-out infinite',
        'glow-pulse': 'glow-pulse 3s ease-in-out infinite',
        'slide-up': 'slide-up 0.5s ease-out',
        'fade-in': 'fade-in 0.3s ease-out',
        'shimmer': 'shimmer 2s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        'glow-pulse': {
          '0%, 100%': { boxShadow: '0 0 20px rgb(var(--kiro-accent) / 0.3)' },
          '50%': { boxShadow: '0 0 40px rgb(var(--kiro-accent) / 0.6)' },
        },
        'slide-up': {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
      },
    },
  },
  plugins: [],
}
