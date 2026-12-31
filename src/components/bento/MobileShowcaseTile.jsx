import React, { Suspense, lazy, useRef, useState } from 'react';
import { Scan, Timer, Flame, MessageSquareCheck, ArrowRight, Smartphone } from 'lucide-react';
import { bentoTilesMeta } from '../../data/portfolioData';
import StageSkeleton from './three/StageSkeleton';

const MobileShowcaseStage3D = lazy(() => import('./three/MobileShowcaseStage3D'));

const APPS = [
  { id: 'lelescan', label: 'lelescan_ai', icon: Scan, badge: 'YOLO Fish Scan' },
  { id: 'pacelab', label: 'PaceLab Pro', icon: Timer, badge: 'Split Calculator' },
  { id: 'traproleet', label: 'TRAPROLEET', icon: Flame, badge: 'Streak Calendar' },
  { id: 'absention', label: 'Smart_absention', icon: MessageSquareCheck, badge: 'OpenAI + Attend' },
];

const RACE_DISTANCES = ['5K', '10K', '21.1K'];

export default function MobileShowcaseTile({ onInspect }) {
  const [activeApp, setActiveApp] = useState('lelescan');
  const [raceDistance, setRaceDistance] = useState('5K');
  const tabRefs = useRef([]);
  const meta = bentoTilesMeta.mobile;

  const currentApp = APPS.find((a) => a.id === activeApp) || APPS[0];

  const handleTabKeyDown = (e, idx) => {
    let nextIdx = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      nextIdx = (idx + 1) % APPS.length;
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      nextIdx = (idx - 1 + APPS.length) % APPS.length;
    } else if (e.key === 'Home') {
      nextIdx = 0;
    } else if (e.key === 'End') {
      nextIdx = APPS.length - 1;
    }

    if (nextIdx !== null) {
      e.preventDefault();
      setActiveApp(APPS[nextIdx].id);
      tabRefs.current[nextIdx]?.focus();
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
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
            aria-label="Inspect Watch You NVR and Flutter Suite architecture"
            className="mt-4 inline-flex items-center gap-1.5 min-h-[44px] text-sm font-medium text-[#0066CC] dark:text-[#2997FF] hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] rounded-md"
          >
            <span>Inspect architecture</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Right 3D Stage Column */}
      <div className="lg:col-span-8">
        {/* Flat Monochrome App Switcher */}
        <div
          className="grid grid-cols-2 sm:grid-cols-4 gap-1 rounded-lg p-0.5 border border-black/10 dark:border-white/15 bg-black/[0.03] dark:bg-white/[0.04] mb-3"
          role="tablist"
          aria-label="Mobile application previews"
        >
          {APPS.map((app, idx) => {
            const Icon = app.icon;
            const selected = activeApp === app.id;
            return (
              <button
                key={app.id}
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                id={`mobile-tab-${app.id}`}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={`mobile-panel-${app.id}`}
                tabIndex={selected ? 0 : -1}
                onClick={() => setActiveApp(app.id)}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
                className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[36px] px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
                  selected
                    ? 'bg-[#1D1D1F] text-white dark:bg-[#F5F5F7] dark:text-[#1D1D1F]'
                    : 'text-[#6E6E73] dark:text-[#A1A1A6] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F7]'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{app.label}</span>
              </button>
            );
          })}
        </div>

        {/* Contextual Race Distance Controls for PaceLab Pro */}
        {activeApp === 'pacelab' && (
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <span className="text-xs font-medium text-[#6E6E73] dark:text-[#A1A1A6]">
              Target Distance
            </span>
            <div
              className="grid grid-cols-3 gap-1 p-0.5 rounded-lg border border-black/10 dark:border-white/15 bg-black/[0.03] dark:bg-white/[0.04]"
              role="group"
              aria-label="Select race distance for split calculation"
            >
              {RACE_DISTANCES.map((dist) => {
                const active = raceDistance === dist;
                return (
                  <button
                    key={dist}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setRaceDistance(dist)}
                    className={`min-h-[44px] sm:min-h-[32px] px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                      active
                        ? 'bg-[#1D1D1F] text-white dark:bg-[#F5F5F7] dark:text-[#1D1D1F]'
                        : 'text-[#6E6E73] dark:text-[#A1A1A6] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F7]'
                    }`}
                  >
                    {dist}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 3D Floating Bezel-less Smartphone Stage */}
        <div
          id={`mobile-panel-${activeApp}`}
          role="tabpanel"
          aria-labelledby={`mobile-tab-${activeApp}`}
          tabIndex={0}
          className="focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] rounded-xl"
        >
          <Suspense
            fallback={
              <StageSkeleton
                icon={Smartphone}
                label={`Loading 3D Smartphone (${currentApp.label})...`}
                heightClass="h-[340px] sm:h-[380px]"
              />
            }
          >
            <MobileShowcaseStage3D
              activeApp={activeApp}
              raceDistance={raceDistance}
            />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
