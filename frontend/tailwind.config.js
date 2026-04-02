/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-dm-sans)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-jetbrains)', 'monospace'],
        display: ['var(--font-syne)', 'sans-serif'],
      },
      colors: {
        surface: {
          DEFAULT: '#f4f4fb',
          card: '#ffffff',
          muted: '#eeeef8',
          border: '#e0e0f0',
        },
        ink: {
          DEFAULT: '#1e1b4b',
          muted: '#6366a0',
          subtle: '#9394c0',
        },
        accent: {
          DEFAULT: '#6c63ff',
          light: '#8b85ff',
          dim: '#6c63ff18',
        },
        jade: {
          DEFAULT: '#059669',
          light: '#10b981',
          dim: '#05966918',
        },
        amber: {
          task: '#d97706',
          dim: '#d9770618',
        },
        rose: {
          task: '#e11d48',
          dim: '#e11d4818',
        },
      },
    },
  },
  plugins: [],
}
