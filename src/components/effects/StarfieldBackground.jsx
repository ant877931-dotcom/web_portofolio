import React, { useMemo, useRef } from 'react';
import { useTheme } from '../../context/ThemeContext';
import usePrefersReducedMotion from '../../hooks/usePrefersReducedMotion';

/**
 * Three-Tier Diagonal Monochrome Vector Streaks (Industrial Carbon Dark Mode Only):
 * - Path 1: High arc — 3s duration | 0s delay   | starts top: 10%, right: -5% | translates (-110vw, 40vh)
 * - Path 2: Mid arc  — 2s duration | 1s delay   | starts top: 40%, right: -5% | translates (-110vw, 50vh)
 * - Path 3: Low arc  — 1s duration | 2.5s delay | starts top: 70%, right: 10% | translates (-100vw, 30vh)
 *
 * Rendered strictly as ultra-subtle monochrome/silver vector lines in dark mode only,
 * preserving the Swiss Technical Datasheet clarity in light mode.
 */

export default function StarfieldBackground() {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';
  const containerRef = useRef(null);
  const reducedMotion = usePrefersReducedMotion();

  // Generate subtle monochrome calibration points (visible at low opacity in dark mode only)
  const stars = useMemo(() => {
    const starList = [];
    const cols = 8;
    const rows = 5;
    let id = 0;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (Math.random() < 0.28) continue;

        const cellX = (c / cols) * 100;
        const cellY = (r / rows) * 100;
        const x = Math.min(98, Math.max(2, cellX + Math.random() * (100 / cols) * 0.85));
        const y = Math.min(94, Math.max(3, cellY + Math.random() * (100 / rows) * 0.85));

        const size = Math.random() < 0.75 ? 1.0 : 1.5;
        const twinkleType = Math.random() < 0.6 ? 'subtle' : 'steady';
        const duration = 4.5 + Math.random() * 4.5;
        const delay = Math.random() * 5.0;

        starList.push({
          id: id++,
          x,
          y,
          size,
          twinkleType,
          duration,
          delay,
        });
      }
    }

    return starList;
  }, []);

  // Keep Light Mode (Swiss Technical Datasheet) completely clean
  if (!isDark) {
    return null;
  }

  return (
    <div
      ref={containerRef}
      className="shooting-stars-layer absolute inset-0 pointer-events-none overflow-hidden z-0"
      aria-hidden="true"
    >
      {/* Subtle monochrome silver reference dots */}
      {stars.map((star) => {
        const baseOpacity = star.size > 1.2 ? 0.24 : 0.14;
        const animationClass = reducedMotion
          ? ''
          : star.twinkleType === 'subtle'
          ? 'animate-star-subtle'
          : '';

        return (
          <span
            key={star.id}
            className={`absolute rounded-full ${animationClass}`}
            style={{
              left: `${star.x}%`,
              top: `${star.y}%`,
              width: `${star.size}px`,
              height: `${star.size}px`,
              backgroundColor: '#D4D4D8',
              opacity: baseOpacity,
              '--min-opacity': baseOpacity * 0.45,
              '--max-opacity': baseOpacity * 1.4,
              animationDuration: `${star.duration}s`,
              animationDelay: `${star.delay}s`,
            }}
          />
        );
      })}

      {/* Preserved 3-Tier Diagonal Vector Flight Paths */}
      {!reducedMotion && (
        <>
          <div
            key="shooting-star-1"
            data-testid="shooting-star-1"
            className="shooting-star-base shooting-star--1"
            aria-hidden="true"
          >
            <div className="shooting-star-trail shooting-star-trail--1" />
            <div className="shooting-star-head shooting-star-head--1" />
          </div>

          <div
            key="shooting-star-2"
            data-testid="shooting-star-2"
            className="shooting-star-base shooting-star--2"
            aria-hidden="true"
          >
            <div className="shooting-star-trail shooting-star-trail--2" />
            <div className="shooting-star-head shooting-star-head--2" />
          </div>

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
