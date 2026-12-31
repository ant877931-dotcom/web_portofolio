import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export default function ThemeToggle({ className = '' }) {
  const { resolvedTheme, toggleTheme, isTransitioning } = useTheme();

  const isDark = resolvedTheme === 'dark';
  const label = isDark ? 'Switch to light mode' : 'Switch to dark mode';

  const handleThemeToggle = (event) => {
    if (event && typeof event.preventDefault === 'function') {
      event.preventDefault();
    }
    if (isTransitioning) return;
    toggleTheme();
  };

  return (
    <button
      type="button"
      onClick={handleThemeToggle}
      aria-label="Toggle color theme"
      aria-pressed={isDark}
      aria-busy={isTransitioning}
      className={`group relative inline-flex items-center justify-center w-11 h-11 min-w-[44px] min-h-[44px] shrink-0 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] dark:focus-visible:ring-[#2997FF] ${
        isTransitioning ? 'cursor-wait opacity-80' : ''
      } ${className}`}
      title={label}
    >
      <span className="inline-flex items-center justify-center w-8 h-8 rounded-full text-[#6E6E73] group-hover:text-[#1D1D1F] dark:text-[#A1A1A6] dark:group-hover:text-[#F5F5F7] bg-[#F5F5F7] dark:bg-[#1D1D1F] group-hover:bg-[#E8E8ED] dark:group-hover:bg-[#2C2C2E] transition-colors">
        {isDark ? (
          <Sun className="w-4 h-4 text-[#F5F5F7]" aria-hidden="true" />
        ) : (
          <Moon className="w-4 h-4 text-[#1D1D1F]" aria-hidden="true" />
        )}
      </span>
    </button>
  );
}
