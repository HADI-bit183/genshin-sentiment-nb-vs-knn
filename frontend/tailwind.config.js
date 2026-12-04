/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Cinzel"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      colors: {
        teyvat: {
          bg: '#0B101D',
          card: '#141B2D',
          soft: '#1B243B',
          gold: '#D3BC8E',
          goldBright: '#F0DCAC',
          ivory: '#F5EFE6',
          anemo: '#4CC9B0',
          electro: '#A78BFA',
          pyro: '#F87171',
          hydro: '#38BDF8',
        },
      },
    },
  },
  plugins: [],
}
