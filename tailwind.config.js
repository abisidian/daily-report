/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"SF Pro Display"', 'Inter', 'ui-sans-serif', 'system-ui'],
        body: ['Inter', 'ui-sans-serif', 'system-ui'],
      },
      colors: {
        primary: {
          DEFAULT: '#2563EB',
          foreground: '#F8FAFC',
        },
        accent: {
          DEFAULT: '#0EA5E9',
        },
        muted: {
          DEFAULT: '#F1F5F9',
          foreground: '#1E293B',
        },
      },
    },
  },
  plugins: [],
}
