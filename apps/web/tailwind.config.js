/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#FAF8F4',
        stage: '#EFECE4',
        surface: '#FFFFFF',
        border: '#E3DFD6',
        ink: '#1E242B',
        muted: '#5C646D',
        sage: {
          DEFAULT: '#2A8C6A',
          hover: '#227457',
        },
        coral: {
          DEFAULT: '#E86A4A',
          hover: '#D5593A',
        },
        term: {
          border: '#343D48',
          input: '#171C22',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
      },
    },
  },
  plugins: [],
};
