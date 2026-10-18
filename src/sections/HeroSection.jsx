import React, { useState } from 'react';
import { ArrowDown, Cpu } from 'lucide-react';
import GithubIcon from '../components/GithubIcon';
import StarfieldBackground from '../components/effects/StarfieldBackground';

export default function HeroSection() {
  const [imgError, setImgError] = useState(false);

  const scrollToProjects = (e) => {
    e.preventDefault();
    const projectsEl = document.getElementById('projects');
    if (projectsEl) {
      projectsEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      id="home"
      className="hero-section relative isolate pt-28 pb-20 sm:pt-36 sm:pb-28 lg:pt-40 lg:pb-32 bg-brand-bg dark:bg-brand-dark-bg overflow-hidden border-b border-brand-border dark:border-brand-dark-border"
    >
      {/* 1. Subtle Dotted Grid Pattern with smooth radial fade */}
      <div className="hero-dotted-grid" aria-hidden="true" />

      {/* 2. Cinematic Night Sky Starfield & Three Shooting Stars */}
      <StarfieldBackground />

      {/* 3. Hero Content Layer */}
      <div className="hero-content max-w-container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column: Intro & CTAs */}
          <div className="lg:col-span-7">
            <div className="inline-block text-xs font-mono text-brand-muted dark:text-brand-dark-secondary mb-4">
              Bangka Belitung, Indonesia
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-brand-text dark:text-brand-dark-text leading-[1.15] mb-6">
              AI &amp; IoT Engineer turning ideas into{' '}
              <span className="text-brand-blue dark:text-brand-dark-accent">real applications.</span>
            </h1>

            <p className="text-base sm:text-lg text-brand-muted dark:text-brand-dark-secondary leading-relaxed mb-8 max-w-xl">
              Educated at{' '}
              <span className="text-brand-text dark:text-brand-dark-text font-medium">
                Politeknik Manufaktur Bangka Belitung
              </span>
              . I build systems combining computer vision, embedded sensors, cloud databases, and automation pipelines.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href="#projects"
                onClick={scrollToProjects}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium text-white bg-brand-blue hover:bg-brand-blue-hover dark:bg-brand-dark-accent dark:hover:bg-brand-blue transition-colors"
              >
                <span>View Projects</span>
                <ArrowDown className="w-4 h-4" />
              </a>

              <a
                href="https://github.com/ant877931-dotcom"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium text-brand-text dark:text-brand-dark-text bg-white dark:bg-brand-dark-surface border border-brand-border dark:border-brand-dark-border hover:border-brand-blue dark:hover:border-brand-dark-accent transition-colors"
              >
                <GithubIcon className="w-4 h-4" />
                <span>GitHub Profile</span>
              </a>
            </div>
          </div>

          {/* Right Column: Genuine Prototyping Hardware Workbench */}
          <div className="lg:col-span-5">
            <div className="rounded-xl overflow-hidden border border-brand-border dark:border-brand-dark-border bg-white dark:bg-brand-dark-surface shadow-subtle dark:shadow-dark-card">
              <div className="aspect-[4/3] w-full overflow-hidden bg-brand-surface dark:bg-brand-dark-surface-subtle">
                {!imgError ? (
                  <img
                    src="/assets/hardware-setup.jpg"
                    alt="Prototyping workbench with microcontrollers, breadboard wiring, and sensors"
                    className="w-full h-full object-cover object-center"
                    onError={() => setImgError(true)}
                    loading="eager"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center">
                    <Cpu className="w-10 h-10 text-brand-blue dark:text-brand-dark-accent mb-2" />
                    <span className="text-xs font-mono text-brand-muted dark:text-brand-dark-muted">
                      Hardware Prototyping Workbench
                    </span>
                  </div>
                )}
              </div>
              <div className="px-4 py-3 border-t border-brand-border dark:border-brand-dark-border bg-white dark:bg-brand-dark-surface">
                <p className="text-xs text-brand-muted dark:text-brand-dark-secondary">
                  Physical prototyping workbench: microcontrollers, sensor logic, and testing instruments.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
