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
        'sicrep-green': '#1a5f2a',
        'sicrep-green-dark': '#145222',
        'sicrep-green-light': '#2d8b42',
      },
    },
  },
  plugins: [],
}
export default config
