/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        neon: {
          cyan:   '#00d4e8',
          pink:   '#e8005a',
          purple: '#9b23e8',
          blue:   '#1a6bff',
          dark:   '#08080f',
          card:   '#10101e',
          border: '#1e1e35',
          text:   '#dde3ed',
          muted:  '#7a849a',
        },
      },
      boxShadow: {
        'neon-cyan':   '0 0 8px rgba(0, 212, 232, 0.18)',
        'neon-pink':   '0 0 8px rgba(232, 0, 90, 0.18)',
        'neon-purple': '0 0 8px rgba(155, 35, 232, 0.18)',
        'neon-blue':   '0 0 8px rgba(26, 107, 255, 0.18)',
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'cyber-grid': 'linear-gradient(rgba(0,212,232,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(0,212,232,0.04) 1px, transparent 1px)',
      },
      animation: {
        'pulse-fast': 'pulse 1.5s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
    },
  },
  plugins: [],
}