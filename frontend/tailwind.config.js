/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      colors: {
        ink: '#111111',
        muted: '#6B7280',
        soft: '#F7F8F9',
        mint: {
          50: '#EEFDF6',
          100: '#D3FAEA',
          200: '#A7F3D4',
          500: '#10B981',
          700: '#047857',
        },
      },
    },
  },
  plugins: [],
}
