import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#080514',
        surface: '#110C24',
        sidebar: '#090416',
        border: '#251B47',
        ink: '#F8FAFC',
        muted: '#94A3B8',
        accent: {
          DEFAULT: '#8B5CF6',
          light: '#A78BFA',
        },
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;
