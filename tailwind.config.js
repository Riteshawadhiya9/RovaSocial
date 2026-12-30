/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        canvas: 'var(--background)',
        surface: 'var(--surface)',
        raised: 'var(--surface-raised)',
        foreground: 'var(--text)',
        muted: 'var(--text-muted)',
        line: 'var(--border)',
        emerald: 'var(--brand-emerald)',
        tangerine: 'var(--brand-tangerine)',
      },
      boxShadow: {
        panel: 'var(--shadow-panel)',
      },
    },
  },
  plugins: [],
};
