/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: ['class', '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        ink: { 950: 'rgb(var(--c-bg) / <alpha-value>)', 900: 'rgb(var(--c-bg2) / <alpha-value>)', 800: 'rgb(var(--c-surface) / <alpha-value>)' },
        fg: 'rgb(var(--c-fg) / <alpha-value>)',
        mute: 'rgb(var(--c-mute) / <alpha-value>)',
        electric: '#3b82f6',
        violet: '#8b5cf6',
        teal: '#22d3ee',
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'Sora', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        drift: { '0%,100%': { transform: 'translate3d(0,0,0)' }, '50%': { transform: 'translate3d(3%,-4%,0)' } },
        shine: { to: { transform: 'translateX(100%)' } },
        spin360: { to: { transform: 'rotate(360deg)' } },
        marquee: { from: { transform: 'translateX(0)' }, to: { transform: 'translateX(-50%)' } },
      },
      animation: { drift: 'drift 18s ease-in-out infinite', spin360: 'spin360 6s linear infinite', marquee: 'marquee 38s linear infinite' },
    },
  },
  plugins: [],
};
