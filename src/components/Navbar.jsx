import React, { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';
import GithubIcon from './GithubIcon';
import ThemeToggle from './ThemeToggle';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      setScrolled(scrollY > 20);

      // Bottom of page fallback when final section cannot scroll to top of viewport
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

      const sections = ['home', 'expertise', 'projects', 'about', 'contact'];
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

  const navLinks = [
    { name: 'Home', href: '#home' },
    { name: 'Expertise', href: '#expertise' },
    { name: 'Projects', href: '#projects' },
    { name: 'About', href: '#about' },
    { name: 'Contact', href: '#contact' },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-200 ${
        scrolled
          ? 'bg-white/90 dark:bg-brand-dark-bg/90 backdrop-blur-md border-b border-brand-border dark:border-brand-dark-border'
          : 'bg-white dark:bg-brand-dark-bg border-b border-brand-border/60 dark:border-brand-dark-border/60'
      }`}
    >
      <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14">
          {/* Personal Brand */}
          <a
            href="#home"
            className="text-sm font-semibold tracking-tight text-brand-text dark:text-brand-dark-text hover:text-brand-blue dark:hover:text-brand-dark-accent transition-colors"
            aria-label="Portfolio Home"
          >
            AI &amp; IoT Engineer
          </a>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-6" aria-label="Main Navigation">
            {navLinks.map((link) => {
              const isActive = activeSection === link.href.substring(1);
              return (
                <a
                  key={link.name}
                  href={link.href}
                  className={`text-sm transition-colors py-1 ${
                    isActive
                      ? 'text-brand-blue dark:text-brand-dark-accent font-medium'
                      : 'text-brand-muted dark:text-brand-dark-secondary hover:text-brand-text dark:hover:text-brand-dark-text'
                  }`}
                >
                  {link.name}
                </a>
              );
            })}

            <div className="h-3.5 w-px bg-brand-border dark:border-brand-dark-border" aria-hidden="true" />

            {/* Theme Toggle */}
            <ThemeToggle />

            {/* GitHub link */}
            <a
              href="https://github.com/ant877931-dotcom"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub Profile (opens in new tab)"
              className="inline-flex items-center gap-1.5 text-sm text-brand-muted dark:text-brand-dark-secondary hover:text-brand-text dark:hover:text-brand-dark-text transition-colors"
            >
              <GithubIcon className="w-4 h-4" />
              <span>GitHub</span>
            </a>
          </nav>

          {/* Mobile navigation controls */}
          <div className="flex md:hidden items-center gap-3">
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setIsOpen(!isOpen)}
              className="p-1.5 rounded text-brand-muted dark:text-brand-dark-secondary hover:text-brand-text dark:hover:text-brand-dark-text focus:outline-none"
              aria-expanded={isOpen}
              aria-controls="mobile-menu"
              aria-label="Toggle navigation menu"
            >
              {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu dropdown */}
      {isOpen && (
        <div
          id="mobile-menu"
          className="md:hidden border-b border-brand-border dark:border-brand-dark-border bg-white dark:bg-brand-dark-bg px-4 pt-2 pb-4 space-y-1"
        >
          {navLinks.map((link) => {
            const isActive = activeSection === link.href.substring(1);
            return (
              <a
                key={link.name}
                href={link.href}
                onClick={() => setIsOpen(false)}
                className={`block py-2 text-sm transition-colors ${
                  isActive
                    ? 'text-brand-blue dark:text-brand-dark-accent font-medium'
                    : 'text-brand-muted dark:text-brand-dark-secondary hover:text-brand-text dark:hover:text-brand-dark-text'
                }`}
              >
                {link.name}
              </a>
            );
          })}
          <div className="pt-2 border-t border-brand-border dark:border-brand-dark-border mt-2">
            <a
              href="https://github.com/ant877931-dotcom"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-2 py-2 text-sm text-brand-muted dark:text-brand-dark-secondary hover:text-brand-text dark:hover:text-brand-dark-text"
            >
              <GithubIcon className="w-4 h-4" />
              <span>GitHub @ant877931-dotcom</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
