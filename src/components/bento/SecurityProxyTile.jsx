import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { ShieldAlert, ShieldCheck, ArrowRight } from 'lucide-react';
import usePrefersReducedMotion from '../../hooks/usePrefersReducedMotion';
import { bentoTilesMeta } from '../../data/portfolioData';
import StageSkeleton from './three/StageSkeleton';

const SecurityProxyStage3D = lazy(() => import('./three/SecurityProxyStage3D'));

const MAX_MALICIOUS_PACKETS = 18;
const ATTACK_COOLDOWN_MS = 350;

export default function SecurityProxyTile({ onInspect }) {
  const [blockedCount, setBlockedCount] = useState(18);
  const [shieldPulse, setShieldPulse] = useState(false);
  const [coolingDown, setCoolingDown] = useState(false);
  const [isSaturated, setIsSaturated] = useState(false);
  const [statusAnnouncement, setStatusAnnouncement] = useState('');
  const [attackWave, setAttackWave] = useState({ id: 0, count: 0 });

  const blockedCountRef = useRef(18);
  const activeMaliciousRef = useRef(0);
  const waveIdRef = useRef(0);
  const pulseTimeoutRef = useRef(null);
  const cooldownTimeoutRef = useRef(null);
  const reducedMotion = usePrefersReducedMotion();
  const meta = bentoTilesMeta.security;

  const triggerShieldFlash = useCallback(() => {
    setShieldPulse(true);
    if (pulseTimeoutRef.current) clearTimeout(pulseTimeoutRef.current);
    pulseTimeoutRef.current = setTimeout(() => setShieldPulse(false), 550);
  }, []);

  useEffect(() => {
    return () => {
      if (pulseTimeoutRef.current) clearTimeout(pulseTimeoutRef.current);
      if (cooldownTimeoutRef.current) clearTimeout(cooldownTimeoutRef.current);
    };
  }, []);

  const handlePacketBlocked = useCallback(
    (droppedCount, remainingIncoming) => {
      activeMaliciousRef.current = remainingIncoming;
      if (remainingIncoming < MAX_MALICIOUS_PACKETS) {
        setIsSaturated(false);
      }
      blockedCountRef.current += droppedCount;
      setBlockedCount(blockedCountRef.current);
      triggerShieldFlash();

      if (remainingIncoming === 0) {
        setStatusAnnouncement(
          `Go WAF mitigated simulated attack burst. Total blocked requests: ${blockedCountRef.current}.`
        );
      }
    },
    [triggerShieldFlash]
  );

  const handleActiveMaliciousChange = useCallback((count) => {
    activeMaliciousRef.current = count;
    if (count >= MAX_MALICIOUS_PACKETS) {
      setIsSaturated(true);
    } else {
      setIsSaturated(false);
    }
  }, []);

  const simulateAttack = () => {
    if (coolingDown || isSaturated) return;

    setCoolingDown(true);
    if (cooldownTimeoutRef.current) clearTimeout(cooldownTimeoutRef.current);
    cooldownTimeoutRef.current = setTimeout(() => setCoolingDown(false), ATTACK_COOLDOWN_MS);

    if (reducedMotion) {
      blockedCountRef.current += 6;
      setBlockedCount(blockedCountRef.current);
      triggerShieldFlash();
      setStatusAnnouncement(
        `Blocked 6 simulated RUDY and SSRF requests at Go WAF. Total blocked: ${blockedCountRef.current}.`
      );
      return;
    }

    const availableSlots = Math.max(0, MAX_MALICIOUS_PACKETS - activeMaliciousRef.current);
    const spawnCount = Math.min(6, availableSlots);
    if (spawnCount === 0) {
      setIsSaturated(true);
      setStatusAnnouncement('Go WAF is actively mitigating maximum concurrent attack packets.');
      return;
    }

    waveIdRef.current += 1;
    setAttackWave({ id: waveIdRef.current, count: spawnCount });
    setStatusAnnouncement(
      `Launched ${spawnCount} simulated RUDY and SSRF packets toward Go WAF.`
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {statusAnnouncement}
      </div>

      {/* Left Editorial Column */}
      <div className="lg:col-span-4 flex flex-col items-start">
        <h3 className="text-2xl sm:text-[1.625rem] font-semibold tracking-[-0.025em] leading-[1.15] text-[#1D1D1F] dark:text-[#F5F5F7]">
          {meta.title}
        </h3>
        <p className="mt-1 text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
          {meta.repo}
        </p>
        <p className="mt-3 text-sm sm:text-[15px] leading-relaxed text-[#6E6E73] dark:text-[#A1A1A6]">
          {meta.summary}
        </p>
        <p className="mt-4 text-xs sm:text-[13px] text-[#6E6E73] dark:text-[#A1A1A6]">
          {meta.tags.join(' · ')}
        </p>

        {onInspect && (
          <button
            type="button"
            onClick={onInspect}
            aria-label="Inspect Sentinel Gateway architecture"
            className="mt-4 inline-flex items-center gap-1.5 min-h-[44px] text-sm font-medium text-[#0066CC] dark:text-[#2997FF] hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] rounded-md"
          >
            <span>Inspect architecture</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Right 3D Stage Column */}
      <div className="lg:col-span-8">
        {/* Flat Monochrome Control Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-4 text-xs font-sans">
            <div className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-medium">
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                <span className="font-mono tabular-nums">0%</span> Downtime
              </span>
            </div>
            <span className="text-[#6E6E73] dark:text-[#A1A1A6]">
              Blocked:{' '}
              <strong
                className={`font-mono tabular-nums ${
                  shieldPulse ? 'text-red-600 dark:text-red-400' : 'text-[#1D1D1F] dark:text-[#F5F5F7]'
                }`}
              >
                {blockedCount}
              </strong>
            </span>
          </div>

          <button
            type="button"
            onClick={simulateAttack}
            disabled={coolingDown || isSaturated}
            className={`inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[36px] px-3.5 py-1.5 rounded-lg border text-xs font-medium disabled:opacity-60 disabled:cursor-not-allowed active:scale-[0.98] transition-colors ${
              shieldPulse || isSaturated
                ? 'border-red-500/50 bg-red-500/10 text-red-700 dark:text-red-400'
                : 'border-black/15 dark:border-white/15 bg-transparent text-[#1D1D1F] dark:text-[#F5F5F7] hover:bg-black/[0.04] dark:hover:bg-white/[0.06]'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{isSaturated ? 'Mitigating...' : 'Simulate RUDY / SSRF'}</span>
          </button>
        </div>

        {/* 3D Isometric Network Pipeline Stage */}
        <Suspense
          fallback={
            <StageSkeleton
              icon={ShieldCheck}
              label="Loading Sentinel Gateway 3D Pipeline..."
              heightClass="h-[260px] sm:h-[300px]"
            />
          }
        >
          <SecurityProxyStage3D
            attackWave={attackWave}
            shieldPulse={shieldPulse}
            onPacketBlocked={handlePacketBlocked}
            onActiveMaliciousChange={handleActiveMaliciousChange}
          />
        </Suspense>

        <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" aria-hidden="true" />
            <span>Legitimate Traffic</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-red-500 shrink-0" aria-hidden="true" />
            <span>RUDY / SSRF Deflected at Go WAF</span>
          </span>
        </div>
      </div>
    </div>
  );
}
