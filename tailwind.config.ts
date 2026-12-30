import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        canvas: 'rgb(var(--color-canvas) / <alpha-value>)',
        surface: 'rgb(var(--color-surface) / <alpha-value>)',
        'surface-elevated': 'rgb(var(--color-surface-elevated) / <alpha-value>)',
        sidebar: 'rgb(var(--color-sidebar) / <alpha-value>)',
        sand: 'rgb(var(--color-sand) / <alpha-value>)',
        ink: 'rgb(var(--color-ink) / <alpha-value>)',
        muted: 'rgb(var(--color-muted) / <alpha-value>)',
        border: 'rgb(var(--color-border) / <alpha-value>)',
        brand: {
          DEFAULT: 'rgb(var(--color-brand) / <alpha-value>)',
          light: 'rgb(var(--color-brand-light) / <alpha-value>)',
          dark: 'rgb(var(--color-brand-dark) / <alpha-value>)',
        },
        accent: {
          DEFAULT: 'rgb(var(--color-marigold) / <alpha-value>)',
          light: 'rgb(var(--color-marigold-light) / <alpha-value>)',
          dark: 'rgb(var(--color-marigold-dark) / <alpha-value>)',
          soft: 'rgb(var(--color-marigold-soft) / <alpha-value>)',
        },
        marigold: {
          DEFAULT: 'rgb(var(--color-marigold) / <alpha-value>)',
          light: 'rgb(var(--color-marigold-light) / <alpha-value>)',
          soft: 'rgb(var(--color-marigold-soft) / <alpha-value>)',
          dark: 'rgb(var(--color-marigold-dark) / <alpha-value>)',
        },
        gold: {
          DEFAULT: 'rgb(var(--color-gold) / <alpha-value>)',
          soft: 'rgb(var(--color-gold-soft) / <alpha-value>)',
        },
        verified: {
          DEFAULT: 'rgb(var(--color-verified) / <alpha-value>)',
          soft: 'rgb(var(--color-verified-soft) / <alpha-value>)',
        },
        danger: {
          DEFAULT: 'rgb(var(--color-danger) / <alpha-value>)',
          soft: 'rgb(var(--color-danger-soft) / <alpha-value>)',
        },
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        serif: ['var(--font-serif)', 'Georgia', 'serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      borderRadius: {
        card: 'var(--radius-card)',
        control: 'var(--radius-control)',
        pill: '9999px',
      },
      boxShadow: {
        soft: '0 2px 12px rgba(10, 10, 13, 0.04)',
        lift: '0 18px 40px -12px rgba(10, 10, 13, 0.14)',
        pill: '0 8px 30px rgba(10, 10, 13, 0.08), 0 1px 3px rgba(10, 10, 13, 0.04)',
        panel: '0 24px 60px -16px rgba(10, 10, 13, 0.25)',
      },
    },
  },
  plugins: [],
};

export default config;
