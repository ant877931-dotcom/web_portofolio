import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useTheme } from '../../context/ThemeContext';

/**
 * Three Cinematic Shooting Star Flight Paths Specification:
 * - Path 1: High arc — 3s duration | 0s delay   | starts top: 10%, right: -5% | translates (-110vw, 40vh)
 * - Path 2: Mid arc  — 2s duration | 1s delay   | starts top: 40%, right: -5% | translates (-110vw, 50vh)
 * - Path 3: Low arc  — 1s duration | 2.5s delay | starts top: 70%, right: 10% | translates (-100vw, 30vh)
 *
 * All three paths move diagonally from top-right toward bottom-left with white heads leading
 * and fading electric-blue trails streaming toward the upper-right.
 * Layering: Starfield sits behind hero headline, description, CTAs, and System Topology diagram.
 */

export default function StarfieldBackground() {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';
  const containerRef = useRef(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  // Monitor prefers-reduced-motion media query
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mediaQuery.matches);

    const handleChange = (e) => setReducedMotion(e.matches);
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  // Generate a natural, irregular distribution of 45 stationary twinkling stars
  const stars = useMemo(() => {
    const starList = [];
    const cols = 8;
    const rows = 6;
    let id = 0;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (Math.random() < 0.12) continue;

        const cellX = (c / cols) * 100;
        const cellY = (r / rows) * 100;
        const x = Math.min(98, Math.max(2, cellX + (Math.random() * (100 / cols) * 0.85)));
        const y = Math.min(94, Math.max(3, cellY + (Math.random() * (100 / rows) * 0.85)));

        const sizeRand = Math.random();
        let size = 1.0;
        let isProminent = false;
        if (sizeRand < 0.60) {
          size = 1.0 + Math.random() * 0.4;
        } else if (sizeRand < 0.88) {
          size = 1.4 + Math.random() * 0.4;
        } else {
          size = 2.0 + Math.random() * 0.4;
          isProminent = true;
        }

        const typeRand = Math.random();
        const twinkleType = typeRand < 0.5 ? 'subtle' : typeRand < 0.85 ? 'pulse' : 'steady';
        const duration = 3.5 + Math.random() * 4.5;
        const delay = Math.random() * 5.0;
        const isBlueTint = Math.random() < 0.28;

        starList.push({
          id: id++,
          x,
          y,
          size,
          isProminent,
          twinkleType,
          duration,
          delay,
          isBlueTint
        });
      }
    }

    return starList;
  }, []);

  return (
    <div
      ref={containerRef}
      className="shooting-stars-layer absolute inset-0 pointer-events-none overflow-hidden z-0"
      aria-hidden="true"
    >
      {/* Subtle deep-space atmospheric vignette in dark mode */}
      <div
        className={`absolute inset-0 transition-opacity duration-500 ${
          isDark
            ? 'opacity-100 bg-gradient-to-b from-[#08111F]/70 via-transparent to-[#0B1120]/40'
            : 'opacity-0'
        }`}
      />

      {/* Additional soft radial nebula glow in dark mode */}
      {isDark && (
        <div
          className="absolute -top-24 right-1/4 w-96 h-96 rounded-full bg-blue-900/10 blur-3xl pointer-events-none"
        />
      )}

      {/* Stationary Twinkling Stars (45 stars) */}
      {stars.map((star) => {
        const baseColor = isDark
          ? star.isBlueTint ? '#93C5FD' : '#FFFFFF'
          : star.isBlueTint ? '#3B82F6' : '#94A3B8';

        const baseOpacity = isDark
          ? star.isProminent ? 0.85 : 0.45
          : star.isProminent ? 0.32 : 0.16;

        const minOpacity = baseOpacity * 0.45;
        const maxOpacity = Math.min(1.0, baseOpacity * 1.55);

        const glowStyle = isDark && star.isProminent
          ? { boxShadow: `0 0 4px 1px ${star.isBlueTint ? 'rgba(59, 130, 246, 0.65)' : 'rgba(255, 255, 255, 0.65)'}` }
          : {};

        const animationClass = star.twinkleType === 'pulse'
          ? 'animate-star-pulse'
          : star.twinkleType === 'subtle'
          ? 'animate-star-subtle'
          : '';

        return (
          <span
            key={star.id}
            className={`absolute rounded-full transition-colors duration-300 ${animationClass}`}
            style={{
              left: `${star.x}%`,
              top: `${star.y}%`,
              width: `${star.size}px`,
              height: `${star.size}px`,
              backgroundColor: baseColor,
              opacity: baseOpacity,
              '--min-opacity': minOpacity,
              '--max-opacity': maxOpacity,
              animationDuration: `${star.duration}s`,
              animationDelay: `${star.delay}s`,
              ...glowStyle
            }}
          />
        );
      })}

      {/* Exactly Three Cinematic Shooting Star Flight Paths */}
      {!reducedMotion && (
        <>
          {/* Path 1: High Arc (3s duration, 0s delay) */}
          <div
            key="shooting-star-1"
            data-testid="shooting-star-1"
            className="shooting-star-base shooting-star--1"
            aria-hidden="true"
          >
            <div className="shooting-star-trail shooting-star-trail--1" />
            <div className="shooting-star-head shooting-star-head--1" />
          </div>

          {/* Path 2: Mid Arc (2s duration, 1s delay) */}
          <div
            key="shooting-star-2"
            data-testid="shooting-star-2"
            className="shooting-star-base shooting-star--2"
            aria-hidden="true"
          >
            <div className="shooting-star-trail shooting-star-trail--2" />
            <div className="shooting-star-head shooting-star-head--2" />
          </div>

          {/* Path 3: Low Arc (1s duration, 2.5s delay) */}
          <div
            key="shooting-star-3"
            data-testid="shooting-star-3"
            className="shooting-star-base shooting-star--3"
            aria-hidden="true"
          >
            <div className="shooting-star-trail shooting-star-trail--3" />
            <div className="shooting-star-head shooting-star-head--3" />
          </div>
        </>
      )}
    </div>
  );
}
