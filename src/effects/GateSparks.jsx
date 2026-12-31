import React, { useEffect, useRef } from 'react';
import { useTheme } from '../context/ThemeContext';
import { GATE_TRANSITION_DURATION } from '../constants/transition';

// Strict particle limit to guarantee 60fps performance across desktop and mobile
const MAX_PARTICLES = 120;

// Explicit spark trigger function matching Master Prompt
export const fireSparks = () => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('gate:fire-sparks'));
  }
};

export default function GateSparks() {
  const canvasRef = useRef(null);
  const animFrameRef = useRef(null);
  const wasTransitioningRef = useRef(false);
  const { isTransitioning } = useTheme();

  // Mount-only spark engine driven by gate:fire-sparks (never cancelled by isTransitioning flip)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Cap DPR to 2 for optimal GPU fill-rate performance on mobile & retina
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.scale(dpr, dpr);
    };

    resize();

    let particles = [];

    // Trigger three-stage cinematic sequence
    const triggerSequence = () => {
      const prefersReducedMotion = typeof window !== 'undefined' && 
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReducedMotion) return;

      // Promote to Top Layer if popover API is supported so sparks render above View Transition snapshots
      try {
        if (canvas.showPopover && !canvas.matches(':popover-open')) {
          canvas.showPopover();
        }
      } catch (e) {}

      resize();

      // Reset state
      particles = [];
      let detonated = false;

      // Strictly pure white (#FFFFFF) and electric blue (#3B82F6) only
      const colors = ['#FFFFFF', '#3B82F6'];

      // --- PHASE 1: Helper to spawn inward converging particles from all 4 edges ---
      const createInwardParticle = (now) => {
        // Random perimeter edge: 0: top, 1: bottom, 2: left, 3: right
        const side = Math.floor(Math.random() * 4);
        let startX = 0;
        let startY = 0;

        if (side === 0) { // Top edge
          startX = Math.random() * width;
          startY = -15;
        } else if (side === 1) { // Bottom edge
          startX = Math.random() * width;
          startY = height + 15;
        } else if (side === 2) { // Left edge
          startX = -15;
          startY = Math.random() * height;
        } else { // Right edge
          startX = width + 15;
          startY = Math.random() * height;
        }

        // Target: distributed across a narrow central impact zone around x = width * 0.5
        const targetX = width * 0.5 + (Math.random() - 0.5) * (width * 0.04);
        const targetY = height * (0.12 + Math.random() * 0.76);

        // Arrival timed between 900ms and 1200ms
        const travelDuration = 900 + Math.random() * 300;

        // Subtle electromagnetic orbital / sinusoidal deflection
        const curveFreq = Math.random() < 0.5 ? 1 : 2;
        const curveAmp = (Math.random() - 0.5) * Math.min(width, height) * 0.18;

        return {
          phase: 'inward',
          startX,
          startY,
          x: startX,
          y: startY,
          prevX: startX,
          prevY: startY,
          targetX,
          targetY,
          spawnTime: now,
          travelDuration,
          curveFreq,
          curveAmp,
          jitterSeed: Math.random() * Math.PI * 2,
          color: colors[Math.floor(Math.random() * colors.length)],
          size: Math.random() * 2.2 + 1.2,
          glow: Math.random() * 10 + 6,
          alpha: 0.2,
          type: Math.random() < 0.5 ? 'streak' : 'spark'
        };
      };

      // --- PHASE 3: Helper to spawn high-speed outward friction sparks from the core ---
      const createOutwardParticle = () => {
        const originX = width * 0.5 + (Math.random() - 0.5) * 6;
        const originY = height * (0.14 + Math.random() * 0.72);

        // Two dominant horizontal streams: 50% Rightward (0 deg), 50% Leftward (180 deg)
        const isRightward = Math.random() < 0.5;
        const spreadRad = (14 * Math.PI) / 180; // +/- 7 degrees spread
        const baseAngle = isRightward ? 0 : Math.PI;
        const angle = baseAngle + (Math.random() - 0.5) * spreadRad;

        // High outward velocity (target equivalent to 90-120 px/frame at 60fps)
        const minVelocity = Math.max(28, width * 0.026);
        const maxVelocity = Math.max(52, width * 0.048);
        const speed = minVelocity + Math.random() * (maxVelocity - minVelocity);

        // Particle types: streaks, sharp sparks, larger hot fragments, trailing embers
        const randType = Math.random();
        let type = 'streak';
        let size = Math.random() * 2.2 + 1.2;
        let gravity = 0.40 + Math.random() * 0.35; // Heavy downward acceleration

        if (randType < 0.45) {
          type = 'streak'; // High-speed luminous streaks
          size = Math.random() * 2.2 + 1.2;
          gravity = 0.32 + Math.random() * 0.22;
        } else if (randType < 0.72) {
          type = 'spark'; // Sharp sparks
          size = Math.random() * 2.4 + 1.4;
          gravity = 0.44 + Math.random() * 0.26;
        } else if (randType < 0.88) {
          type = 'fragment'; // Larger glowing fragments
          size = Math.random() * 3.4 + 2.2;
          gravity = 0.55 + Math.random() * 0.30;
        } else {
          type = 'ember'; // Fine trailing sparks
          size = Math.random() * 1.4 + 0.8;
          gravity = 0.26 + Math.random() * 0.16;
        }

        return {
          phase: 'exploding',
          x: originX,
          y: originY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          gravity,
          size,
          color: colors[Math.floor(Math.random() * colors.length)],
          life: 1.0,
          decay: Math.random() * 0.003 + 0.0035, // Lifespan calibrated for 1500-3500ms
          type,
          glow: Math.random() * 14 + 8,
          alpha: 1.0
        };
      };

      // Spawn initial wave of inward converging particles from all 4 edges (Phase 1)
      const initialInwardCount = Math.min(80, Math.floor(width * 0.05) + 40);
      for (let i = 0; i < initialInwardCount; i++) {
        particles.push(createInwardParticle(performance.now()));
      }

      // Cancel any running animation loop
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }

      const startTime = performance.now();
      const duration = GATE_TRANSITION_DURATION; // Authoritative 3500ms

      const render = (now) => {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);

        ctx.clearRect(0, 0, width, height);

        // ====================================================================
        // PHASE 1 & 2: INWARD SWARM (0-1200ms) & CENTRAL COLLAPSE (1200-1500ms)
        // ====================================================================
        if (elapsed < 1500) {
          // Continuous secondary inward spawn during first 500ms (respecting MAX_PARTICLES)
          if (elapsed < 500 && particles.length < MAX_PARTICLES && Math.random() < 0.45) {
            particles.push(createInwardParticle(now));
          }

          // Central energy compression factor during Phase 2 (1200ms - 1500ms)
          const isCollapsing = elapsed >= 1200;
          const collapseRatio = isCollapsing ? Math.max(0, (1500 - elapsed) / 300) : 1;

          // Render converging particles
          ctx.save();
          for (let i = particles.length - 1; i >= 0; i--) {
            const p = particles[i];
            if (p.phase !== 'inward') continue;

            p.prevX = p.x;
            p.prevY = p.y;

            const pElapsed = now - p.spawnTime;
            const inwardProgress = Math.min(1, pElapsed / p.travelDuration);

            // Eased electromagnetic acceleration inward
            const ease = inwardProgress * inwardProgress * (3 - 2 * inwardProgress);

            let curX = p.startX + (p.targetX - p.startX) * ease;
            let curY = p.startY + (p.targetY - p.startY) * ease;

            // Perpendicular sinusoidal deflection that dampens as it hits center
            const dx = p.targetX - p.startX;
            const dy = p.targetY - p.startY;
            const dist = Math.hypot(dx, dy) || 1;
            const perpX = -dy / dist;
            const perpY = dx / dist;
            const wave = Math.sin(inwardProgress * Math.PI * p.curveFreq) * p.curveAmp * (1 - inwardProgress);

            curX += perpX * wave;
            curY += perpY * wave;

            // In Phase 2 (1200-1500ms), compress particles tightly into central core along x = 0.5
            if (isCollapsing) {
              const coreX = width * 0.5 + (p.targetX - width * 0.5) * collapseRatio;
              curX = coreX + Math.sin(now * 0.05 + p.jitterSeed) * 5 * collapseRatio;
              curY = p.targetY + Math.cos(now * 0.05 + p.jitterSeed) * 10 * collapseRatio;
              p.alpha = 1.0;
              p.color = Math.random() < 0.65 ? '#FFFFFF' : '#3B82F6';
            } else {
              p.alpha = Math.min(1, 0.2 + inwardProgress * 0.8);
            }

            p.x = curX;
            p.y = curY;

            ctx.shadowColor = p.color;
            ctx.shadowBlur = isCollapsing ? p.glow * 1.5 : p.glow;
            ctx.globalAlpha = p.alpha;

            if (p.type === 'streak') {
              ctx.strokeStyle = p.color;
              ctx.lineWidth = p.size;
              ctx.lineCap = 'round';
              ctx.beginPath();
              ctx.moveTo(p.prevX, p.prevY);
              ctx.lineTo(p.x, p.y);
              ctx.stroke();
            } else {
              ctx.fillStyle = p.color;
              ctx.beginPath();
              ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
              ctx.fill();
            }
          }
          ctx.restore();

          // Render Phase 2 intense central energy core column (1200-1500ms)
          if (isCollapsing) {
            const collapseIntensity = 1 - collapseRatio; // 0 to 1 as it reaches 1500ms
            ctx.save();
            ctx.strokeStyle = `rgba(59, 130, 246, ${0.4 + collapseIntensity * 0.6})`;
            ctx.lineWidth = 2 + collapseRatio * 6;
            ctx.shadowColor = '#FFFFFF';
            ctx.shadowBlur = 20 + collapseIntensity * 15;
            ctx.beginPath();
            ctx.moveTo(width * 0.5, height * 0.08);
            ctx.lineTo(width * 0.5, height * 0.92);
            ctx.stroke();

            // Inner white filament
            ctx.strokeStyle = `rgba(255, 255, 255, ${0.7 + collapseIntensity * 0.3})`;
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.moveTo(width * 0.5, height * 0.15);
            ctx.lineTo(width * 0.5, height * 0.85);
            ctx.stroke();
            ctx.restore();
          }
        }

        // ====================================================================
        // PHASE 3: MASSIVE OUTWARD DETONATION (1500ms - 3500ms)
        // ====================================================================
        if (elapsed >= 1500) {
          // Trigger explosion precisely at 1500ms threshold
          if (!detonated) {
            detonated = true;

            // Spawn up to MAX_PARTICLES high-speed outward friction sparks from the core
            const outwardParticles = [];
            const spawnCount = Math.min(MAX_PARTICLES, Math.max(90, Math.floor(width * 0.06) + 40));

            for (let i = 0; i < spawnCount; i++) {
              outwardParticles.push(createOutwardParticle());
            }

            // Replace particles with outward blast, strictly capped at MAX_PARTICLES
            particles = outwardParticles.slice(0, MAX_PARTICLES);
          }

          // Central Detonation Shockwave Flash (1500ms - 1800ms)
          const flashElapsed = elapsed - 1500;
          if (flashElapsed < 300) {
            const flashAlpha = (1 - flashElapsed / 300) * 0.9;
            ctx.save();
            ctx.strokeStyle = `rgba(255, 255, 255, ${flashAlpha})`;
            ctx.lineWidth = 8 * (1 - flashElapsed / 300) + 1.5;
            ctx.shadowColor = '#3B82F6';
            ctx.shadowBlur = 32;
            ctx.beginPath();
            ctx.moveTo(width * 0.5, 0);
            ctx.lineTo(width * 0.5, height);
            ctx.stroke();

            // Subtle horizontal energy halo
            const haloWidth = Math.min(width * 0.35, flashElapsed * 3.5);
            ctx.strokeStyle = `rgba(59, 130, 246, ${flashAlpha * 0.6})`;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(width * 0.5 - haloWidth, height * 0.5);
            ctx.lineTo(width * 0.5 + haloWidth, height * 0.5);
            ctx.stroke();
            ctx.restore();
          }

          // Update and render outward exploding particles
          ctx.save();
          for (let i = particles.length - 1; i >= 0; i--) {
            const p = particles[i];
            if (p.phase !== 'exploding') continue;

            // Ballistic physics: high horizontal velocity + heavy downward gravity arc
            p.x += p.vx;
            p.y += p.vy;
            p.vy += p.gravity; // Downward gravity acceleration
            p.vx *= 0.991;     // Gentle drag maintaining edge-to-edge trajectory
            p.life -= p.decay;

            // Accelerate fade in final 600ms before 3500ms
            if (elapsed > duration - 600) {
              p.life -= 0.02;
            }

            // Despawn only after traveling well past the screen edges or lifetime expired
            if (p.life <= 0 || p.x < -300 || p.x > width + 300 || p.y > height + 300) {
              particles.splice(i, 1);
              continue;
            }

            let alpha = Math.max(0, Math.min(p.life, 1));

            // Natural edge fade as particles reach or exceed screen boundaries
            if (p.x < 0) {
              alpha *= Math.max(0, 1 + p.x / 300);
            } else if (p.x > width) {
              alpha *= Math.max(0, 1 - (p.x - width) / 300);
            }

            ctx.shadowColor = p.color;
            ctx.shadowBlur = p.glow;
            ctx.globalAlpha = alpha;

            if (p.type === 'streak') {
              // High-speed directional streak with motion vector tail
              ctx.strokeStyle = p.color;
              ctx.lineWidth = p.size;
              ctx.lineCap = 'round';
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(p.x - p.vx * 2.8, p.y - p.vy * 2.0);
              ctx.stroke();
            } else if (p.type === 'fragment') {
              // Molten fragment with outer blue glow and pure white spark core
              ctx.fillStyle = p.color;
              ctx.beginPath();
              ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
              ctx.fill();

              ctx.fillStyle = '#FFFFFF';
              ctx.beginPath();
              ctx.arc(p.x, p.y, p.size * 0.45, 0, Math.PI * 2);
              ctx.fill();
            } else {
              // Sharp point spark or trailing ember
              ctx.fillStyle = p.color;
              ctx.beginPath();
              ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
              ctx.fill();
            }
          }
          ctx.restore();
        }

        // Maintain strict particle count limit at all times
        if (particles.length > MAX_PARTICLES) {
          particles.splice(MAX_PARTICLES);
        }

        // Loop continuation / completion
        if (progress < 1 && (elapsed < 1500 || particles.length > 0)) {
          animFrameRef.current = requestAnimationFrame(render);
        } else {
          ctx.clearRect(0, 0, width, height);
          try {
            if (canvas.hidePopover && canvas.matches(':popover-open')) {
              canvas.hidePopover();
            }
          } catch (e) {}
        }
      };

      animFrameRef.current = requestAnimationFrame(render);
    };

    // Support direct trigger via custom event
    const handleFireEvent = () => triggerSequence();
    window.addEventListener('gate:fire-sparks', handleFireEvent);
    window.addEventListener('resize', resize, { passive: true });

    return () => {
      window.removeEventListener('gate:fire-sparks', handleFireEvent);
      window.removeEventListener('resize', resize);
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
        animFrameRef.current = null;
      }
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      try {
        if (canvas.hidePopover && canvas.matches(':popover-open')) {
          canvas.hidePopover();
        }
      } catch (e) {}
    };
  }, []);

  // Clean up only when an active transition finishes (true -> false)
  useEffect(() => {
    if (wasTransitioningRef.current && !isTransitioning) {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
        animFrameRef.current = null;
      }
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
        try {
          if (canvas.hidePopover && canvas.matches(':popover-open')) {
            canvas.hidePopover();
          }
        } catch (e) {}
      }
    }
    wasTransitioningRef.current = isTransitioning;
  }, [isTransitioning]);

  return (
    <canvas
      ref={canvasRef}
      popover="manual"
      tabIndex={-1}
      className="fixed inset-0 w-full h-full pointer-events-none z-[99999] bg-transparent border-0 p-0 m-0"
      aria-hidden="true"
    />
  );
}
