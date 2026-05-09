/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'arena-bg': '#0a0a0f',
        'arena-dark': '#12121a',
        'arena-surface': '#1a1a2e',
        'arena-primary': '#6366f1',
        'arena-secondary': '#8b5cf6',
        'arena-accent': '#f43f5e',
        'arena-gold': '#fbbf24',
        'arena-green': '#22c55e',
        'arena-cyan': '#06b6d4',
      },
      animation: {
        'pulse-glow': 'pulseGlow 2s ease-in-out infinite',
        'float': 'float 3s ease-in-out infinite',
        'shake': 'shake 0.5s ease-in-out',
        'slide-up': 'slideUp 0.5s ease-out',
        'slide-down': 'slideDown 0.5s ease-out',
        'attack': 'attack 0.3s ease-out',
        'damage': 'damage 0.3s ease-out',
        'heal': 'heal 0.5s ease-out',
      },
      keyframes: {
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 20px rgba(99, 102, 241, 0.5)' },
          '50%': { boxShadow: '0 0 40px rgba(99, 102, 241, 0.8)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        shake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '25%': { transform: 'translateX(-10px)' },
          '75%': { transform: 'translateX(10px)' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        slideDown: {
          '0%': { transform: 'translateY(-20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        attack: {
          '0%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.2) translateX(20px)' },
          '100%': { transform: 'scale(1)' },
        },
        damage: {
          '0%, 100%': { transform: 'translateX(0)', filter: 'brightness(1)' },
          '25%': { transform: 'translateX(-5px)', filter: 'brightness(2)' },
          '75%': { transform: 'translateX(5px)', filter: 'brightness(2)' },
        },
        heal: {
          '0%': { transform: 'scale(1)', filter: 'hue-rotate(0deg)' },
          '50%': { transform: 'scale(1.1)', filter: 'hue-rotate(60deg) brightness(1.5)' },
          '100%': { transform: 'scale(1)', filter: 'hue-rotate(0deg)' },
        },
      },
      fontFamily: {
        'gaming': ['"Orbitron", "Rajdhani", sans-serif'],
        'body': ['"Rajdhani", sans-serif'],
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'hero-pattern': 'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%239C92AC\' fill-opacity=\'0.08\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")',
      },
    },
  },
  plugins: [],
}
