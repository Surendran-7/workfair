import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        bg: '#1c1c21',
        bg2: '#141417',
        bg3: '#242429',
        bg4: '#2e2e35',
        card: '#26262c',
        border: '#3a3a42',
        accent: '#5b6af0',
        accent2: '#10b981',
        accent3: '#f59e0b',
        danger: '#ef4444',
      },
      fontFamily: {
        sans: ['DM Sans', 'sans-serif'],
        mono: ['DM Mono', 'monospace'],
      },
    },
  },
  plugins: [],
}
export default config
