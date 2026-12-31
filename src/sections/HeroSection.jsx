import React, { Suspense, lazy, useState } from 'react';
import { ArrowDown, ArrowUpRight, Cpu, FileText } from 'lucide-react';
import GithubIcon from '../components/GithubIcon';
import StarfieldBackground from '../components/effects/StarfieldBackground';
import { profileData } from '../data/portfolioData';

const HardwareHero3D = lazy(() => import('../components/hero/HardwareHero3D'));

function HeroVisualFallback() {
  const [imgError, setImgError] = useState(false);

  if (imgError) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center p-10 text-center bg-white dark:bg-black">
        <Cpu className="w-10 h-10 text-[#6E6E73] dark:text-[#A1A1A6] mb-2" aria-hidden="true" />
        <span className="text-xs font-sans font-medium text-[#6E6E73] dark:text-[#A1A1A6]">
          Hardware Prototyping Workbench
        </span>
      </div>
    );
  }

  return (
    <picture className="block w-full h-full">
      <source srcSet="/assets/hardware-setup.webp" type="image/webp" />
      <img
        src="/assets/hardware-setup.jpg"
        alt="Embedded hardware workbench with microcontrollers, sensors, and edge computing setup"
        width={1200}
        height={896}
        decoding="async"
        fetchPriority="high"
        className="block w-full h-full object-cover object-[50%_75%] rounded-none"
        onError={() => setImgError(true)}
        loading="eager"
      />
    </picture>
  );
}

export default function HeroSection() {
  const scrollToSystems = (e) => {
    e.preventDefault();
    const el = document.getElementById('systems');
    if (el) {
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  };

  return (
    <section
      id="home"
      className="hero-section relative isolate pt-20 sm:pt-24 lg:pt-28 pb-20 lg:pb-28 bg-white dark:bg-black bg-arch-grid border-b border-black/10 dark:border-white/10 overflow-x-hidden"
    >
      {/* Subtle monochrome 3-tier diagonal vector streaks (Dark mode only) */}
      <StarfieldBackground />

      {/* Consistent Rhythm Container (max-w-6xl mx-auto px-6 sm:px-8) */}
      <div className="hero-content max-w-6xl mx-auto px-6 sm:px-8 relative z-10 text-center">
        <div className="max-w-4xl mx-auto">
          {/* Concise Identity Line */}
          <p className="text-sm sm:text-base font-medium text-[#6E6E73] dark:text-[#A1A1A6] mb-4">
            <span className="text-[#1D1D1F] dark:text-[#F5F5F7] font-semibold">
              {profileData.name}
            </span>{' '}
            &mdash; {profileData.role}
          </p>

          {/* Single-Ink Display Headline */}
          <h1 className="font-sans font-semibold tracking-[-0.025em] text-[clamp(2.75rem,6.5vw,5.25rem)] leading-[1.02] text-[#1D1D1F] dark:text-[#F5F5F7]">
            {profileData.headlinePrefix} {profileData.headlineAccent}
          </h1>

          {/* One-Sentence Subtitle */}
          <p className="mt-6 text-lg sm:text-xl text-[#6E6E73] dark:text-[#A1A1A6] leading-relaxed max-w-2xl mx-auto">
            {profileData.subtext}
          </p>

          {/* Clean Single-Row Pill CTAs */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <a
              href="#systems"
              onClick={scrollToSystems}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-2.5 rounded-full text-sm font-medium text-white bg-[#0071E3] hover:bg-[#0077ED] transition-colors"
            >
              <span>Explore Systems</span>
              <ArrowDown className="w-4 h-4" aria-hidden="true" />
            </a>

            <a
              href={profileData.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full text-sm font-medium text-[#1D1D1F] dark:text-[#F5F5F7] bg-[#F5F5F7] dark:bg-[#111113] border border-black/10 dark:border-white/10 hover:bg-[#E8E8ED] dark:hover:bg-[#1D1D1F] transition-colors"
            >
              <GithubIcon className="w-4 h-4 shrink-0" />
              <span>GitHub</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#6E6E73] dark:text-[#A1A1A6] shrink-0" aria-hidden="true" />
              <span className="sr-only"> (opens in new tab)</span>
            </a>

            <a
              href={profileData.cvUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full text-sm font-medium text-[#0071E3] dark:text-[#2997FF] hover:underline transition-colors"
            >
              <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>View / Print CV</span>
              <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="sr-only"> (opens in new tab)</span>
            </a>
          </div>

          {/* Quiet Borderless Metric Line (Unified font-sans) */}
          <p className="mt-8 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1.5 text-xs sm:text-sm font-sans font-medium text-[#6E6E73] dark:text-[#A1A1A6] tabular-nums">
            {profileData.signalStrip.map((metric, idx) => (
              <React.Fragment key={metric.value}>
                <span className="whitespace-nowrap text-[#1D1D1F] dark:text-[#F5F5F7] font-medium">
                  {metric.value}
                </span>
                {idx < profileData.signalStrip.length - 1 && (
                  <span className="text-[#D2D2D7] dark:text-[#3A3A3C]" aria-hidden="true">
                    &middot;
                  </span>
                )}
              </React.Fragment>
            ))}
          </p>
        </div>
      </div>

      {/* Full-Bleed Interactive 3D Hardware Showcase */}
      <div className="relative z-10 mt-10 sm:mt-12 w-full rounded-none overflow-hidden bg-white dark:bg-black">
        <div className="relative w-full h-[48vh] sm:h-[58vh] lg:h-[68vh] min-h-[360px] max-h-[720px]">
          <Suspense fallback={<HeroVisualFallback />}>
            <HardwareHero3D />
          </Suspense>

          {/* Subtle top & bottom edge fades so the 3D canvas blends seamlessly into the Hero background */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-14 sm:h-16 bg-gradient-to-b from-white via-white/60 to-transparent dark:from-black dark:via-black/60 dark:to-transparent z-10"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-14 sm:h-16 bg-gradient-to-t from-white via-white/60 to-transparent dark:from-black dark:via-black/60 dark:to-transparent z-10"
          />
        </div>
      </div>
    </section>
  );
}
