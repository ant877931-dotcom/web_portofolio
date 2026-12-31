import React from 'react';
import { ArrowUp } from 'lucide-react';
import GithubIcon from '../components/GithubIcon';
import { profileData } from '../data/portfolioData';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  const scrollToTop = () => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  return (
    <footer className="py-10 bg-[#F5F5F7] dark:bg-[#111113] text-xs font-sans text-[#6E6E73] dark:text-[#A1A1A6] transition-colors">
      <div className="max-w-6xl mx-auto px-6 sm:px-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-center sm:text-left">
            <span className="font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
              {profileData.name}
            </span>
            <span className="mx-2 text-[#D2D2D7] dark:text-[#3A3A3C]">&middot;</span>
            <span>Politeknik Manufaktur Bangka Belitung</span>
          </div>

          <div className="flex items-center gap-4">
            <span>&copy; {currentYear}</span>

            <a
              href={profileData.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 min-h-[44px] px-1 text-[#1D1D1F] dark:text-[#F5F5F7] hover:text-[#0066CC] dark:hover:text-[#2997FF] transition-colors"
              aria-label="GitHub Profile"
            >
              <GithubIcon className="w-3.5 h-3.5" />
              <span>{profileData.githubHandle}</span>
            </a>

            <button
              type="button"
              onClick={scrollToTop}
              className="group inline-flex items-center justify-center w-11 h-11 min-w-[44px] min-h-[44px] -mr-1.5 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] dark:focus-visible:ring-[#2997FF]"
              aria-label="Back to top"
            >
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-white dark:bg-[#0A0A0B] border border-black/5 dark:border-white/10 text-[#6E6E73] group-hover:text-[#1D1D1F] dark:text-[#A1A1A6] dark:group-hover:text-[#F5F5F7] shadow-soft dark:shadow-none transition-colors">
                <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
