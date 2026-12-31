import React, { Suspense, lazy, useCallback, useState } from 'react';
import { ScanLine, Video, ArrowRight, Pause, Play } from 'lucide-react';
import { bentoTilesMeta } from '../../data/portfolioData';
import StageSkeleton from './three/StageSkeleton';

const EdgeVisionStage3D = lazy(() => import('./three/EdgeVisionStage3D'));

export default function EdgeVisionTile({ onInspect }) {
  const [mode, setMode] = useState('fry'); // 'fry' | 'nvr'
  const [paused, setPaused] = useState(false);
  const [count, setCount] = useState(142);
  const [activeDetections, setActiveDetections] = useState(9);
  const meta = bentoTilesMeta.vision;

  const handleCountIncrement = useCallback(() => {
    setCount((prev) => prev + 1);
  }, []);

  const handleDetectionsChange = useCallback((visibleCount) => {
    setActiveDetections(visibleCount);
  }, []);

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
            onClick={() => onInspect(mode)}
            aria-label={
              mode === 'nvr'
                ? 'Inspect Watch You NVR architecture'
                : 'Inspect Fish Fry Counting architecture'
            }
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
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <div
              className="flex-1 sm:flex-initial grid grid-cols-2 sm:inline-flex gap-1 rounded-lg p-0.5 border border-black/10 dark:border-white/15 bg-black/[0.03] dark:bg-white/[0.04]"
              role="group"
              aria-label="Vision simulation view mode"
            >
              <button
                type="button"
                aria-pressed={mode === 'fry'}
                onClick={() => setMode('fry')}
                className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[34px] px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                  mode === 'fry'
                    ? 'bg-[#1D1D1F] text-white dark:bg-[#F5F5F7] dark:text-[#1D1D1F]'
                    : 'text-[#6E6E73] dark:text-[#A1A1A6] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F7]'
                }`}
              >
                <ScanLine className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="sm:hidden">Fry Counter</span>
                <span className="hidden sm:inline">YOLO26s Fry Counter</span>
              </button>
              <button
                type="button"
                aria-pressed={mode === 'nvr'}
                onClick={() => setMode('nvr')}
                className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[34px] px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                  mode === 'nvr'
                    ? 'bg-[#1D1D1F] text-white dark:bg-[#F5F5F7] dark:text-[#1D1D1F]'
                    : 'text-[#6E6E73] dark:text-[#A1A1A6] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F7]'
                }`}
              >
                <Video className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="sm:hidden">Edge NVR</span>
                <span className="hidden sm:inline">Edge NVR Multi-Cam</span>
              </button>
            </div>

            <button
              type="button"
              aria-pressed={paused}
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? 'Resume vision simulation' : 'Pause vision simulation'}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[36px] px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-transparent text-xs font-medium text-[#1D1D1F] dark:text-[#F5F5F7] hover:bg-black/[0.04] dark:hover:bg-white/[0.06] transition-colors"
            >
              {paused ? (
                <>
                  <Play className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Resume</span>
                </>
              ) : (
                <>
                  <Pause className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Pause</span>
                </>
              )}
            </button>
          </div>

          <div className="font-mono text-xs tabular-nums text-[#6E6E73] dark:text-[#A1A1A6]">
            {mode === 'fry' ? (
              <div className="flex items-center gap-2">
                <span>COUNT</span>
                <span className="text-[#1D1D1F] dark:text-[#F5F5F7] font-semibold">{count}</span>
                <span className="text-black/20 dark:text-white/20" aria-hidden="true">|</span>
                <span className="text-emerald-700 dark:text-emerald-400">{activeDetections} det</span>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
                <span>4 CAM &middot; OFFLINE NVR</span>
              </div>
            )}
          </div>
        </div>

        {/* 3D Procedural Hardware Stage */}
        <Suspense
          fallback={
            <StageSkeleton
              icon={ScanLine}
              label="Loading Raspberry Pi & YOLO26s 3D Stage..."
            />
          }
        >
          <EdgeVisionStage3D
            mode={mode}
            paused={paused}
            count={count}
            onCountIncrement={handleCountIncrement}
            onDetectionsChange={handleDetectionsChange}
          />
        </Suspense>
      </div>
    </div>
  );
}
