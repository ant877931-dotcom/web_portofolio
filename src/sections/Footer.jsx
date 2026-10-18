import React from 'react';
import { ArrowUp } from 'lucide-react';
import GithubIcon from '../components/GithubIcon';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="py-8 bg-white dark:bg-brand-dark-bg border-t border-brand-border dark:border-brand-dark-border text-xs text-brand-muted dark:text-brand-dark-secondary transition-colors">
      <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          {/* Identity & Education */}
          <div className="text-center sm:text-left">
            <span className="font-medium text-brand-text dark:text-brand-dark-text">
              AI &amp; IoT Engineer
            </span>
            <span className="mx-2 text-brand-border dark:text-brand-dark-border">&bull;</span>
            <span>Politeknik Manufaktur Bangka Belitung</span>
          </div>

          {/* Copyright & Actions */}
          <div className="flex items-center gap-4">
            <span>&copy; {currentYear}</span>

            <a
              href="https://github.com/ant877931-dotcom"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-brand-text dark:text-brand-dark-text hover:text-brand-blue dark:hover:text-brand-dark-accent transition-colors"
              aria-label="GitHub Profile"
            >
              <GithubIcon className="w-3.5 h-3.5" />
              <span>GitHub</span>
            </a>

            <button
              type="button"
              onClick={scrollToTop}
              className="p-1.5 rounded text-brand-muted hover:text-brand-text dark:text-brand-dark-muted dark:hover:text-brand-dark-text transition-colors"
              aria-label="Back to top"
            >
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
