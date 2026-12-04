/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Fredoka"', '"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      colors: {
        fest: {
          sky: '#9BE7F8',
          skyLight: '#E7FAFE',
          cream: '#FFFBF2',
          paper: '#FFFDF8',
          wood: '#A97952',
          woodDark: '#6B4426',
          caramel: '#C86D2D',
          honey: '#ECC856',
          leaf: '#68B665',
          anemo: '#28A98E',
          electro: '#7C6CE6',
          pyro: '#E05D5D',
          ink: '#4A3423',
          muted: '#7B614C',
        },
      },
    },
  },
  plugins: [],
}
