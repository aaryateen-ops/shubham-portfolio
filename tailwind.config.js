/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#080809',
        surface: '#111114',
        elevated: '#17171B',
        ivory: '#F2EFE9',
        ash: '#9A958C',
        slate: '#66625B',
        vermilion: '#FF4D29',
      },
      fontFamily: {
        display: ['"Inter Tight"', 'sans-serif'],
        serif: ['"Instrument Serif"', 'serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
};
