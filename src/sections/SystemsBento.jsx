import React from 'react';
import EdgeVisionTile from '../components/bento/EdgeVisionTile';
import SecurityProxyTile from '../components/bento/SecurityProxyTile';
import OfflineHardwareTile from '../components/bento/OfflineHardwareTile';
import MobileShowcaseTile from '../components/bento/MobileShowcaseTile';
import { projectsData } from '../data/portfolioData';

export default function SystemsBento({ onInspectProject }) {
  const inspectById = (id) => {
    if (!onInspectProject) return;
    const match = projectsData.find((p) => p.id === id);
    if (match) onInspectProject(match);
  };

  return (
    <section
      id="systems"
      className="py-24 lg:py-32 bg-[#F5F5F7] dark:bg-[#111113] bg-arch-grid border-b border-black/10 dark:border-white/10 scroll-mt-14"
    >
      <div className="max-w-6xl mx-auto px-6 sm:px-8">
        {/* Museum-Rhythm Section Header */}
        <div className="mb-10 sm:mb-12">
          <h2 className="font-sans text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold tracking-[-0.025em] leading-[1.08] text-[#1D1D1F] dark:text-[#F5F5F7]">
            Interactive Systems.
          </h2>
          <p className="mt-2.5 text-sm sm:text-base text-[#6E6E73] dark:text-[#A1A1A6]">
            Live client-side simulations &mdash; toggle modes, trigger attacks, or cut connectivity.
          </p>
        </div>

        {/* Open Editorial Rows: 4 Full-Width Horizontal Rows Separated by Hairlines */}
        <div>
          <div className="border-t border-black/10 dark:border-white/10 py-12 lg:py-16">
            <EdgeVisionTile
              onInspect={(visionMode) =>
                inspectById(visionMode === 'nvr' ? 'watch-you-flutter' : 'ta-project')
              }
            />
          </div>

          <div className="border-t border-black/10 dark:border-white/10 py-12 lg:py-16">
            <SecurityProxyTile onInspect={() => inspectById('sentinel-gateway')} />
          </div>

          <div className="border-t border-black/10 dark:border-white/10 py-12 lg:py-16">
            <OfflineHardwareTile onInspect={() => inspectById('aeroponik-ai')} />
          </div>

          <div className="border-t border-black/10 dark:border-white/10 py-12 lg:py-16">
            <MobileShowcaseTile onInspect={() => inspectById('watch-you-flutter')} />
          </div>
        </div>
      </div>
    </section>
  );
}
