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
        canvas: '#FAF8F4',
        surface: '#FFFFFF',
        sand: '#F2EDE4',
        ink: '#18181B',
        muted: '#57534E',
        border: '#E5DFD3',
        brand: {
          DEFAULT: '#2B215A',
          light: '#3E327D',
          dark: '#1D1540',
        },
        marigold: {
          DEFAULT: '#C27816',
          soft: '#FEF3C7',
          dark: '#92400E',
        },
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        serif: ['var(--font-serif)', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
};

export default config;
