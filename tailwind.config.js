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
          // Light theme tokens
          bg: '#FFFFFF',
          'bg-subtle': '#F8FAFC',
          text: '#111827',
          secondary: '#4B5563',
          muted: '#6B7280',
          navy: '#0F172A',
          blue: '#2563EB',
          'blue-hover': '#1D4ED8',
          surface: '#F1F5F9',
          border: '#E5E7EB',
          // Dark theme tokens (exact values from Master Prompt)
          dark: {
            bg: '#0B1120',
            surface: '#111827',
            'surface-elevated': '#182234',
            'surface-subtle': '#0E1626',
            text: '#F3F4F6',
            secondary: '#9CA3AF',
            muted: '#6B7280',
            border: '#253047',
            accent: '#3B82F6',
            'accent-hover': '#60A5FA',
            'accent-active': '#2563EB',
          }
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace']
      },
      maxWidth: {
        container: '1120px',
      },
      boxShadow: {
        'subtle': '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
        'card': '0 1px 3px 0 rgba(0, 0, 0, 0.06), 0 1px 2px 0 rgba(0, 0, 0, 0.04)',
        'dark-card': '0 1px 3px 0 rgba(0, 0, 0, 0.25)',
      }
    },
  },
  plugins: [],
}
