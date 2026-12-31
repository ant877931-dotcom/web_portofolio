import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { Wifi, WifiOff, ArrowRight } from 'lucide-react';
import usePrefersReducedMotion from '../../hooks/usePrefersReducedMotion';
import { bentoTilesMeta } from '../../data/portfolioData';
import StageSkeleton from './three/StageSkeleton';

const OfflineHardwareStage3D = lazy(() => import('./three/OfflineHardwareStage3D'));

export default function OfflineHardwareTile({ onInspect }) {
  const [offline, setOffline] = useState(false);
  const [queueCount, setQueueCount] = useState(0);
  const [flushing, setFlushing] = useState(false);
  const [statusAnnouncement, setStatusAnnouncement] = useState('');
  const [flushNotice, setFlushNotice] = useState('');
  const [sensor, setSensor] = useState({
    temp: 27.4,
    hum: 78,
    mistActive: true,
  });
  const [isInView, setIsInView] = useState(true);

  const tileRef = useRef(null);
  const flushNoticeTimerRef = useRef(null);
  const reducedMotion = usePrefersReducedMotion();
  const meta = bentoTilesMeta.hardware;

  useEffect(() => {
    const el = tileRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { rootMargin: '80px 0px', threshold: 0.01 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    return () => {
      if (flushNoticeTimerRef.current) clearTimeout(flushNoticeTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (reducedMotion || !isInView) return;

    const interval = setInterval(() => {
      setSensor((prev) => {
        const deltaT = (Math.random() - 0.5) * 0.2;
        const nextTemp = Math.min(28.6, Math.max(26.4, +(prev.temp + deltaT).toFixed(1)));
        const nextHum = Math.min(84, Math.max(73, prev.hum + (Math.random() > 0.5 ? 1 : -1)));
        return {
          temp: nextTemp,
          hum: nextHum,
          mistActive: nextHum < 80,
        };
      });

      if (offline) {
        setQueueCount((q) => Math.min(99, q + 1));
      }
    }, 1100);

    return () => clearInterval(interval);
  }, [offline, reducedMotion, isInView]);

  useEffect(() => {
    if (offline || !flushing) return;

    if (reducedMotion) {
      setQueueCount(0);
      setFlushing(false);
      return;
    }

    const flushTimer = setInterval(() => {
      setQueueCount((q) => {
        if (q <= 1) return 0;
        return q - Math.max(1, Math.ceil(q / 4));
      });
    }, 120);

    return () => clearInterval(flushTimer);
  }, [offline, flushing, reducedMotion]);

  useEffect(() => {
    if (flushing && queueCount === 0) {
      setFlushing(false);
      setStatusAnnouncement('All queued sensor records synced to VPS.');
    }
  }, [flushing, queueCount]);

  const toggleInternet = () => {
    if (flushNoticeTimerRef.current) clearTimeout(flushNoticeTimerRef.current);
    setFlushNotice('');

    if (!offline) {
      const nextQueued = queueCount === 0 ? 12 : queueCount;
      setOffline(true);
      setFlushing(false);
      setQueueCount(nextQueued);
      setStatusAnnouncement(
        `Offline mode enabled. Local misting loop running; ${nextQueued} readings queued.`
      );
    } else {
      const queuedToFlush = queueCount;
      setOffline(false);
      if (queuedToFlush > 0) {
        if (reducedMotion) {
          setQueueCount(0);
          setFlushing(false);
          const msg = `Flushed ${queuedToFlush} queued records to VPS`;
          setFlushNotice(msg);
          setStatusAnnouncement(`Connection restored. ${msg}.`);
          flushNoticeTimerRef.current = setTimeout(() => setFlushNotice(''), 3000);
        } else {
          setFlushing(true);
          setStatusAnnouncement(
            `Connection restored. Flushing ${queuedToFlush} queued readings to VPS.`
          );
        }
      } else {
        setStatusAnnouncement('Connection restored. VPS link synced.');
      }
    }
  };

  return (
    <div
      ref={tileRef}
      className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center"
    >
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {statusAnnouncement}
      </div>

      {/* Left Editorial Column (strictly zero Firebase) */}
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
            aria-label="Inspect Aeroponik AI architecture"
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
          <div className="flex flex-wrap items-center gap-3 text-xs font-sans font-medium">
            <span className="tracking-wide uppercase text-[#6E6E73] dark:text-[#A1A1A6]">
              I2C LCD 20x4 &middot; ESP32-NODE
            </span>
            <span className="inline-flex items-center gap-1 text-[#1D1D1F] dark:text-[#F5F5F7]">
              <span className="w-2 h-2 rounded-full bg-emerald-600 dark:bg-emerald-500" aria-hidden="true" />
              LOOP
            </span>
            <span
              className={`inline-flex items-center gap-1 font-semibold ${
                offline
                  ? 'text-amber-800 dark:text-amber-400'
                  : 'text-emerald-800 dark:text-emerald-400'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  offline ? 'bg-red-600 dark:bg-red-500' : 'bg-emerald-600 dark:bg-emerald-500'
                }`}
                aria-hidden="true"
              />
              {offline ? 'VPS DOWN' : 'VPS LINK'}
            </span>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={offline}
            onClick={toggleInternet}
            className={`inline-flex items-center gap-2 min-h-[44px] sm:min-h-[36px] px-3.5 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
              offline
                ? 'border-amber-500/50 bg-amber-500/10 text-amber-800 dark:text-amber-300'
                : 'border-black/15 dark:border-white/15 bg-transparent text-[#1D1D1F] dark:text-[#F5F5F7] hover:bg-black/[0.04] dark:hover:bg-white/[0.06]'
            }`}
          >
            {offline ? (
              <WifiOff className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" aria-hidden="true" />
            ) : (
              <Wifi className="w-3.5 h-3.5 text-[#6E6E73] dark:text-[#A1A1A6]" aria-hidden="true" />
            )}
            <span>{offline ? 'Restore Internet' : 'Cut Internet'}</span>
          </button>
        </div>

        {/* 3D ESP32 + Relay + 20x4 I2C LCD Stage */}
        <Suspense
          fallback={
            <StageSkeleton
              icon={Wifi}
              label="Loading ESP32 & 20x4 I2C LCD 3D Stage..."
            />
          }
        >
          <OfflineHardwareStage3D
            offline={offline}
            flushing={flushing}
            queueCount={queueCount}
            flushNotice={flushNotice}
            sensor={sensor}
          />
        </Suspense>
      </div>
    </div>
  );
}
