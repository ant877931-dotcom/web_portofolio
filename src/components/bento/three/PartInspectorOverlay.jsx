import React, { useEffect } from 'react';
import { X } from 'lucide-react';

/**
 * Minimal Apple-style 3D Part Inspector Overlay rendered inside a 3D stage container.
 * - Unselected: displays a quiet bottom-left hint ("Click any component to inspect").
 * - Selected: displays a compact floating glass spec card at the bottom of the stage
 *   with Title, IBM Plex Mono spec line, 1-2 sentence technical description, and an
 *   accessible Reset View / Close (×) button + Escape key handler.
 */
export default function PartInspectorOverlay({ selectedPart, onClose }) {
  useEffect(() => {
    if (!selectedPart) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedPart, onClose]);

  if (!selectedPart) {
    return (
      <div className="pointer-events-none select-none absolute bottom-3 left-3.5 sm:bottom-3.5 sm:left-4 z-10">
        <span className="font-sans text-[11px] sm:text-xs font-medium tracking-[-0.01em] text-[#6E6E73] dark:text-[#A1A1A6]">
          Click any component to inspect
        </span>
      </div>
    );
  }

  return (
    <div
      data-inspector-ui="true"
      className="pointer-events-none absolute inset-x-3 bottom-3 sm:inset-x-4 sm:bottom-4 z-10 flex justify-center"
    >
      <div
        role="region"
        aria-label={`${selectedPart.title} specifications`}
        className="pointer-events-auto w-full max-w-lg font-sans bg-white/90 dark:bg-[#161617]/90 backdrop-blur-md border border-black/10 dark:border-white/10 rounded-xl shadow-[0_8px_28px_rgba(0,0,0,0.08)] dark:shadow-[0_12px_32px_rgba(0,0,0,0.45)] px-3.5 py-2.5 sm:px-4 sm:py-3"
      >
        <div className="flex items-start justify-between gap-2.5">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
              <h4 className="text-[13px] sm:text-sm font-semibold tracking-[-0.015em] text-[#1D1D1F] dark:text-[#F5F5F7]">
                {selectedPart.title}
              </h4>
              <span className="font-mono text-[11px] font-medium text-[#6E6E73] dark:text-[#A1A1A6]">
                {selectedPart.spec}
              </span>
            </div>
            <p className="mt-1 text-xs sm:text-[13px] leading-relaxed text-[#424245] dark:text-[#D2D2D7]">
              {selectedPart.description}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Reset camera view and close part inspector"
            title="Reset view (Esc)"
            className="-mr-1.5 -mt-1 inline-flex items-center justify-center min-h-[44px] min-w-[44px] shrink-0 rounded-lg text-[#6E6E73] dark:text-[#A1A1A6] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F7] hover:bg-black/[0.05] dark:hover:bg-white/[0.08] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
