const token = (name) => `rgb(var(--${name}) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      // Цвета заданы переменными в index.css, поэтому обе темы живут на одних и тех же классах.
      colors: {
        bg: token('bg'),
        panel: token('panel'),
        raised: token('raised'),
        line: token('line'),
        ink: token('ink'),
        muted: token('muted'),
        accent: token('accent'),
        'accent-fill': token('accent-fill'),
        good: token('good'),
        'good-fill': token('good-fill'),
        bad: token('bad'),
        warn: token('warn'),
      },
      fontFamily: { mono: ['"Cascadia Code"', '"JetBrains Mono"', 'Consolas', 'Menlo', 'monospace'] },
    },
  },
  plugins: [],
};
