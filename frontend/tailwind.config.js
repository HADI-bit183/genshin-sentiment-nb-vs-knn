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
        'surface-bg': '#F8F9FF',
        surface: '#FFFFFF',
        'surface-low': '#EFF4FF',
        'surface-container': '#E2ECFF',
        'ocean-navy': '#0B1C30',
        'ocean-muted': '#3F4850',
        'ocean-outline': '#BFC7D2',
        brand: '#0284C7',
        'brand-deep': '#006194',
        'brand-light': '#E0F2FE',
      },
      boxShadow: {
        xs: '0 1px 3px rgba(11, 28, 48, 0.04)',
        coastal: '0 12px 28px -6px rgba(2, 132, 199, 0.14), 0 4px 10px -2px rgba(11, 28, 48, 0.05)',
      },
    },
  },
  plugins: [],
}
