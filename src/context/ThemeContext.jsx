import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import { fireSparks } from '../effects/GateSparks';
import { GATE_TRANSITION_DURATION } from '../constants/transition';

// Synchronize shared transition duration into CSS custom property immediately
if (typeof document !== 'undefined') {
  document.documentElement.style.setProperty(
    '--gate-transition-duration',
    `${GATE_TRANSITION_DURATION}ms`
  );
}

const ThemeContext = createContext({
  theme: 'light',
  resolvedTheme: 'light',
  setTheme: () => {},
  toggleTheme: () => {},
  isTransitioning: false,
});

// Reusable singleton AudioContext prevents hitting browser concurrent-context limits
let sharedAudioCtx = null;

function getSharedAudioContext() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;
  if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') {
    sharedAudioCtx = new AudioContextClass();
  }
  return sharedAudioCtx;
}

// Procedural heavy industrial shield gate sound fallback (Web Audio API)
// Produces a mechanical hydraulic unclamp, servo glide, and energy discharge
function playSynthesizedShieldGateSound() {
  try {
    const ctx = getSharedAudioContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    const now = ctx.currentTime;
    const duration = 1.45; // Natural decay of mechanical impact and servo glide

    // Master volume envelope calibrated to balanced playback level
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, now);
    masterGain.gain.linearRampToValueAtTime(0.18, now + 0.05); // Balanced impact
    masterGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    masterGain.connect(ctx.destination);

    // 1. Heavy hydraulic unclamp thud (sub-bass impact punch)
    const impactOsc = ctx.createOscillator();
    impactOsc.type = 'sine';
    impactOsc.frequency.setValueAtTime(68, now);
    impactOsc.frequency.exponentialRampToValueAtTime(28, now + 0.18);

    const impactGain = ctx.createGain();
    impactGain.gain.setValueAtTime(0.65, now);
    impactGain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

    impactOsc.connect(impactGain);
    impactGain.connect(masterGain);
    impactOsc.start(now);
    impactOsc.stop(now + 0.4);

    // 2. Heavy mechanical sliding gate motor sweep
    const motorOsc = ctx.createOscillator();
    motorOsc.type = 'sine';
    motorOsc.frequency.setValueAtTime(85, now);
    motorOsc.frequency.exponentialRampToValueAtTime(175, now + 0.45);
    motorOsc.frequency.exponentialRampToValueAtTime(70, now + duration);

    const motorFilter = ctx.createBiquadFilter();
    motorFilter.type = 'lowpass';
    motorFilter.frequency.setValueAtTime(320, now);
    motorFilter.frequency.exponentialRampToValueAtTime(950, now + 0.5);
    motorFilter.frequency.exponentialRampToValueAtTime(160, now + duration);
    motorFilter.Q.setValueAtTime(1.4, now);

    const motorGain = ctx.createGain();
    motorGain.gain.setValueAtTime(0.25, now + 0.04);
    motorGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    motorOsc.connect(motorFilter);
    motorFilter.connect(motorGain);
    motorGain.connect(masterGain);
    motorOsc.start(now);
    motorOsc.stop(now + duration);

    // 3. Friction discharge shimmer (electric-blue contact spark hiss)
    const shimmerOsc = ctx.createOscillator();
    shimmerOsc.type = 'triangle';
    shimmerOsc.frequency.setValueAtTime(620, now);
    shimmerOsc.frequency.exponentialRampToValueAtTime(380, now + 0.4);

    const shimmerFilter = ctx.createBiquadFilter();
    shimmerFilter.type = 'bandpass';
    shimmerFilter.frequency.setValueAtTime(750, now);
    shimmerFilter.Q.setValueAtTime(2.0, now);

    const shimmerGain = ctx.createGain();
    shimmerGain.gain.setValueAtTime(0.0001, now);
    shimmerGain.gain.linearRampToValueAtTime(0.06, now + 0.06);
    shimmerGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);

    shimmerOsc.connect(shimmerFilter);
    shimmerFilter.connect(shimmerGain);
    shimmerGain.connect(masterGain);
    shimmerOsc.start(now);
    shimmerOsc.stop(now + 0.6);
  } catch (e) {
    // Audio failure must never prevent theme switching
  }
}

export function ThemeProvider({ children }) {
  const isTransitioningRef = useRef(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const shieldAudioRef = useRef(null);

  const [theme, setThemeState] = useState(() => {
    try {
      const stored = localStorage.getItem('theme');
      if (stored === 'light' || stored === 'dark') {
        return stored;
      }
    } catch (e) {
      // Storage unavailable
    }
    return 'light';
  });

  const [resolvedTheme, setResolvedTheme] = useState(() => {
    try {
      const stored = localStorage.getItem('theme');
      if (stored === 'dark') return 'dark';
    } catch (e) {}
    return 'light';
  });

  // Reusable HTML5 Audio instance for /sounds/shield.mp3
  useEffect(() => {
    try {
      const shieldAudio = new Audio('/sounds/shield.mp3');
      shieldAudio.preload = 'auto';
      shieldAudio.volume = 0.45;
      shieldAudio.playbackRate = 1.0;
      shieldAudioRef.current = shieldAudio;

      return () => {
        try {
          shieldAudio.pause();
          shieldAudio.currentTime = 0;
        } catch (e) {}
        shieldAudioRef.current = null;
      };
    } catch (e) {
      shieldAudioRef.current = null;
    }
  }, []);

  // Safe sound trigger: plays shield.mp3 at balanced volume, falling back to Web Audio synthesis if missing/blocked
  const playShieldAudio = () => {
    const prefersReducedMotion = typeof window !== 'undefined' && 
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const shieldAudio = shieldAudioRef.current;
    if (shieldAudio) {
      try {
        shieldAudio.pause();
        shieldAudio.currentTime = 0;
        const playback = shieldAudio.play();
        if (playback && typeof playback.catch === 'function') {
          playback.catch((error) => {
            console.warn('Shield audio playback was unavailable.', error);
            playSynthesizedShieldGateSound();
          });
        }
      } catch (err) {
        console.warn('Shield audio playback was unavailable.', err);
        playSynthesizedShieldGateSound();
      }
    } else {
      playSynthesizedShieldGateSound();
    }
  };

  // Apply theme classes and metadata to the DOM
  const applyThemeToDOM = (isDark) => {
    const root = document.documentElement;
    const themeMeta = document.querySelector('meta[name="theme-color"]');

    if (isDark) {
      root.classList.add('dark');
      root.style.colorScheme = 'dark';
      if (themeMeta) themeMeta.setAttribute('content', '#000000');
      setResolvedTheme('dark');
    } else {
      root.classList.remove('dark');
      root.style.colorScheme = 'light';
      if (themeMeta) themeMeta.setAttribute('content', '#FFFFFF');
      setResolvedTheme('light');
    }
  };

  // Sync OS theme changes when in 'system' mode (no gate animation on OS changes)
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

    const handleOSChange = () => {
      if (theme === 'system') {
        applyThemeToDOM(mediaQuery.matches);
      }
    };

    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', handleOSChange);
      return () => mediaQuery.removeEventListener('change', handleOSChange);
    } else if (mediaQuery.addListener) {
      mediaQuery.addListener(handleOSChange);
      return () => mediaQuery.removeListener(handleOSChange);
    }
  }, [theme]);

  // Set theme with synchronized 3.5s Gate Opening View Transition, Audio & Sparks
  const setTheme = (newTheme, animate = true) => {
    if (newTheme !== 'light' && newTheme !== 'dark' && newTheme !== 'system') return;

    const nextIsDark = newTheme === 'system'
      ? (typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches)
      : newTheme === 'dark';

    const currentIsDark = document.documentElement.classList.contains('dark');

    // If visual appearance does not change, update state & storage without animation
    if (nextIsDark === currentIsDark) {
      setThemeState(newTheme);
      try {
        localStorage.setItem('theme', newTheme);
      } catch (e) {}
      return;
    }

    const supportsViewTransition = typeof document !== 'undefined' && 'startViewTransition' in document;
    const prefersReducedMotion = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Fallback: immediate theme switch if unsupported, reduced motion, or transition already running
    if (!animate || !supportsViewTransition || prefersReducedMotion || isTransitioningRef.current) {
      if (isTransitioningRef.current) return;

      applyThemeToDOM(nextIsDark);
      setThemeState(newTheme);
      try {
        localStorage.setItem('theme', newTheme);
      } catch (e) {}
      return;
    }

    // Capture exact viewport scroll position before beginning the transition
    const scrollX = typeof window !== 'undefined' ? window.scrollX : 0;
    const scrollY = typeof window !== 'undefined' ? window.scrollY : 0;

    // 1. Start heavy shield audio immediately within the user interaction handler
    playShieldAudio();

    // 2. Launch edge-to-edge friction sparks immediately
    fireSparks();

    // 3. Begin cinematic shield gate View Transition
    isTransitioningRef.current = true;
    setIsTransitioning(true);
    document.documentElement.classList.add('gate-transitioning');

    try {
      const transition = document.startViewTransition(() => {
        applyThemeToDOM(nextIsDark);
        setThemeState(newTheme);
        try {
          localStorage.setItem('theme', newTheme);
        } catch (e) {}

        // Keep viewport frozen during the actual View Transition
        if (typeof window !== 'undefined' && (window.scrollX !== scrollX || window.scrollY !== scrollY)) {
          window.scrollTo(scrollX, scrollY);
        }
      });

      const scrollHomeAfterGate = () => {
        if (typeof window === 'undefined') return;
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
      };

      // Fallback timeout protection using GATE_TRANSITION_DURATION
      const fallbackTimer = setTimeout(() => {
        document.documentElement.classList.remove('gate-transitioning');
        isTransitioningRef.current = false;
        setIsTransitioning(false);
        // The exact moment the animation finishes (after 3500ms), scroll to top
        scrollHomeAfterGate();
      }, GATE_TRANSITION_DURATION + 150);

      // Release lock and clean up when the View Transition finishes
      transition.finished
        .catch(() => {})
        .finally(() => {
          clearTimeout(fallbackTimer);
          document.documentElement.classList.remove('gate-transitioning');
          isTransitioningRef.current = false;
          setIsTransitioning(false);
          // The exact moment the animation finishes (after 3500ms), scroll back to top ("Home")
          scrollHomeAfterGate();
        });
    } catch (e) {
      // Graceful fallback if startViewTransition throws
      document.documentElement.classList.remove('gate-transitioning');
      applyThemeToDOM(nextIsDark);
      setThemeState(newTheme);
      try {
        localStorage.setItem('theme', newTheme);
      } catch (err) {}
      if (typeof window !== 'undefined' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      isTransitioningRef.current = false;
      setIsTransitioning(false);
    }
  };

  const toggleTheme = () => {
    const nextTheme = resolvedTheme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme, true);
  };

  return (
    <ThemeContext.Provider value={{ theme, resolvedTheme, setTheme, toggleTheme, isTransitioning }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
