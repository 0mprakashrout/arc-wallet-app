/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['var(--font-display)', 'serif'],
        mono: ['var(--font-mono)', 'monospace'],
        body: ['var(--font-body)', 'sans-serif'],
      },
      colors: {
        arc: {
          bg: '#0A0C10',
          surface: '#111318',
          border: '#1E2230',
          accent: '#00E5CC',
          'accent-dim': '#00B3A0',
          gold: '#F0C060',
          'gold-dim': '#B8933A',
          red: '#FF4560',
          green: '#00D68F',
          muted: '#4A5568',
          text: '#E2E8F0',
          'text-dim': '#718096',
        }
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
        'slide-up': 'slideUp 0.4s ease-out',
        'fade-in': 'fadeIn 0.3s ease-out',
      },
      keyframes: {
        glow: {
          'from': { boxShadow: '0 0 10px rgba(0, 229, 204, 0.3)' },
          'to': { boxShadow: '0 0 25px rgba(0, 229, 204, 0.6), 0 0 50px rgba(0, 229, 204, 0.2)' }
        },
        slideUp: {
          'from': { opacity: '0', transform: 'translateY(20px)' },
          'to': { opacity: '1', transform: 'translateY(0)' }
        },
        fadeIn: {
          'from': { opacity: '0' },
          'to': { opacity: '1' }
        }
      }
    },
  },
  plugins: [],
}
