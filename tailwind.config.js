/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          // Apple-inspired Light Palette
          bg: '#FFFFFF',
          'bg-subtle': '#F5F5F7',
          text: '#1D1D1F',
          secondary: '#6E6E73',
          muted: '#6E6E73',
          surface: '#FFFFFF',
          'surface-subtle': '#F5F5F7',
          border: '#E8E8ED',
          'border-strong': '#D2D2D7',
          blue: '#0071E3',
          'blue-hover': '#0077ED',
          'blue-link': '#0066CC',
          // Apple-inspired Dark Palette
          dark: {
            bg: '#000000',
            surface: '#111113',
            'surface-elevated': '#1D1D1F',
            'surface-subtle': '#111113',
            text: '#F5F5F7',
            secondary: '#A1A1A6',
            muted: '#A1A1A6',
            border: '#2C2C2E',
            'border-strong': '#3A3A3C',
            accent: '#2997FF',
            'accent-hover': '#4DA9FF',
            'accent-active': '#0071E3',
          }
        }
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', '"SF Pro Display"', '"SF Pro Text"', '"Segoe UI"', 'Roboto', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace']
      },
      maxWidth: {
        container: '1120px',
      },
      boxShadow: {
        'soft': '0 4px 24px -4px rgba(0, 0, 0, 0.05), 0 1px 2px rgba(0, 0, 0, 0.03)',
        'showcase': '0 24px 64px -16px rgba(0, 0, 0, 0.14), 0 4px 16px -4px rgba(0, 0, 0, 0.06)',
        'showcase-dark': '0 28px 72px -16px rgba(0, 0, 0, 0.85)',
      }
    },
  },
  plugins: [],
}
