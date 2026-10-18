import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export default function ThemeToggle({ className = "" }) {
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
      className={`relative inline-flex items-center justify-center p-1.5 rounded-md text-brand-muted hover:text-brand-text dark:text-brand-dark-secondary dark:hover:text-brand-dark-text border border-brand-border dark:border-brand-dark-border bg-white dark:bg-brand-dark-surface hover:bg-brand-surface dark:hover:bg-brand-dark-surface-subtle transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue dark:focus-visible:ring-brand-dark-accent ${
        isTransitioning ? 'cursor-wait opacity-80' : ''
      } ${className}`}
      title={label}
    >
      {isDark ? (
        <Sun className="w-4 h-4 text-amber-400 transition-transform duration-200" />
      ) : (
        <Moon className="w-4 h-4 text-brand-muted transition-transform duration-200" />
      )}
    </button>
  );
}
