import React, { useState, useEffect, useRef } from 'react';
import { Menu, X } from 'lucide-react';
import GithubIcon from './GithubIcon';
import ThemeToggle from './ThemeToggle';
import { profileData } from '../data/portfolioData';

const NAV_LINKS = [
  { name: 'Systems', href: '#systems', id: 'systems' },
  { name: 'Benchmarks', href: '#projects', id: 'projects' },
  { name: 'Background', href: '#about', id: 'about' },
  { name: 'Contact', href: '#contact', id: 'contact' },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const headerRef = useRef(null);
  const menuBtnRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;

      // Bottom-of-page fallback so #contact always highlights cleanly
      const docHeight = Math.max(
        document.body.offsetHeight,
        document.body.scrollHeight,
        document.documentElement.scrollHeight,
        document.documentElement.offsetHeight
      );
      if (
        window.innerHeight + scrollY >= document.body.offsetHeight - 50 ||
        window.innerHeight + scrollY >= docHeight - 50
      ) {
        setActiveSection('contact');
        return;
      }

      const sections = ['home', 'systems', 'projects', 'about', 'contact'];
      const scrollPosition = scrollY + Math.min(window.innerHeight * 0.35, 200);

      for (let i = sections.length - 1; i >= 0; i--) {
        const section = sections[i];
        const el = document.getElementById(section);
        if (el) {
          const top = el.offsetTop;
          if (scrollPosition >= top) {
            setActiveSection(section);
            break;
          }
        }
      }
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  // Dismiss mobile menu on Escape or click/tap outside
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
        menuBtnRef.current?.focus();
      }
    };

    const handlePointerDown = (e) => {
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handlePointerDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [isOpen]);

  return (
    <header
      ref={headerRef}
      className="fixed top-0 left-0 right-0 z-50 bg-white/85 dark:bg-black/85 backdrop-blur-md border-b border-black/10 dark:border-white/10 transition-colors duration-200"
    >
      <div className="max-w-6xl mx-auto px-6 sm:px-8">
        <div className="flex items-center justify-between h-14">
          {/* Personal Brand */}
          <a
            href="#home"
            aria-current={activeSection === 'home' ? 'location' : undefined}
            className="font-sans text-[15px] font-semibold tracking-[-0.025em] text-[#1D1D1F] dark:text-[#F5F5F7] hover:text-[#0066CC] dark:hover:text-[#2997FF] transition-colors whitespace-nowrap"
            aria-label="Muhammad Royyan Portfolio Home"
          >
            {profileData.name}
          </a>

          {/* Desktop Navigation — generous spacing, zero index numbers */}
          <nav className="hidden md:flex items-center gap-8" aria-label="Main Navigation">
            {NAV_LINKS.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <a
                  key={link.id}
                  href={link.href}
                  aria-current={isActive ? 'location' : undefined}
                  className={`text-[13px] font-medium py-1 transition-colors whitespace-nowrap ${
                    isActive
                      ? 'text-[#0066CC] dark:text-[#2997FF]'
                      : 'text-[#6E6E73] dark:text-[#A1A1A6] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F7]'
                  }`}
                >
                  {link.name}
                </a>
              );
            })}

            <div className="flex items-center gap-3 pl-2">
              <ThemeToggle />

              <a
                href={profileData.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub Profile (opens in new tab)"
                className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#6E6E73] dark:text-[#A1A1A6] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F7] transition-colors whitespace-nowrap"
              >
                <GithubIcon className="w-4 h-4 shrink-0" />
                <span>GitHub</span>
              </a>
            </div>
          </nav>

          {/* Mobile navigation controls */}
          <div className="flex md:hidden items-center gap-1">
            <ThemeToggle />
            <button
              ref={menuBtnRef}
              type="button"
              onClick={() => setIsOpen((prev) => !prev)}
              className="inline-flex items-center justify-center w-11 h-11 min-w-[44px] min-h-[44px] rounded-full text-[#6E6E73] dark:text-[#A1A1A6] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F7] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] dark:focus-visible:ring-[#2997FF]"
              aria-expanded={isOpen}
              aria-controls="mobile-menu"
              aria-label="Toggle navigation menu"
            >
              {isOpen ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu dropdown */}
      {isOpen && (
        <div
          id="mobile-menu"
          className="md:hidden border-b border-black/10 dark:border-white/10 bg-white/95 dark:bg-black/95 backdrop-blur-md px-6 pt-2 pb-5 space-y-1"
        >
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <a
                key={link.id}
                href={link.href}
                aria-current={isActive ? 'location' : undefined}
                onClick={() => setIsOpen(false)}
                className={`flex items-center min-h-[44px] py-2 text-base font-medium transition-colors ${
                  isActive
                    ? 'text-[#0066CC] dark:text-[#2997FF]'
                    : 'text-[#6E6E73] dark:text-[#A1A1A6] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F7]'
                }`}
              >
                {link.name}
              </a>
            );
          })}
          <div className="pt-3 border-t border-black/[0.06] dark:border-white/[0.08] mt-2">
            <a
              href={profileData.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-2 min-h-[44px] py-2 text-sm font-medium text-[#6E6E73] dark:text-[#A1A1A6] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F7]"
            >
              <GithubIcon className="w-4 h-4" />
              <span>GitHub {profileData.githubHandle}</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
