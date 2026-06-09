import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: '#FF6B00',
        'primary-dark': '#E65C00',
        danger: '#FF4D4F',
        'danger-light': '#FFF1F0',
      },
      boxShadow: {
        'light': '0 2px 8px rgba(0, 0, 0, 0.08)',
        'card': '0 1px 4px rgba(0, 0, 0, 0.06)',
      },
    },
  },
  plugins: [],
} satisfies Config;
