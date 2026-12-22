/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#FFFFFF',
        stage: '#F6F7F8',
        surface: '#FFFFFF',
        border: '#E5E7EB',
        ink: '#181C20',
        muted: '#5A626A',
        sage: {
          DEFAULT: '#2A8C6A',
          hover: '#227457',
        },
        coral: {
          DEFAULT: '#E86A4A',
          hover: '#D5593A',
        },
        term: {
          border: '#2D333B',
          input: '#14181C',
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
