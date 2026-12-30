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
        sidebar: '#090416',
        sand: 'rgb(var(--color-sand) / <alpha-value>)',
        ink: 'rgb(var(--color-ink) / <alpha-value>)',
        muted: 'rgb(var(--color-muted) / <alpha-value>)',
        border: 'rgb(var(--color-border) / <alpha-value>)',
        brand: {
          DEFAULT: '#111114',
          light: '#27272E',
          dark: '#0A0A0D',
        },
        accent: {
          DEFAULT: '#C84B31',
          light: '#DF644B',
        },
        marigold: {
          DEFAULT: '#C84B31',
          soft: '#FDF1ED',
          dark: '#9E3721',
        },
        verified: {
          DEFAULT: '#0E704D',
          soft: '#EAF6F1',
        },
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        serif: ['var(--font-serif)', 'Georgia', 'serif'],
      },
      boxShadow: {
        soft: '0 2px 12px rgba(15, 15, 18, 0.04)',
        lift: '0 18px 40px -12px rgba(15, 15, 18, 0.14)',
        pill: '0 8px 30px rgba(15, 15, 18, 0.08), 0 1px 3px rgba(15, 15, 18, 0.04)',
        panel: '0 24px 60px -16px rgba(10, 10, 13, 0.25)',
      },
    },
  },
  plugins: [],
};

export default config;
