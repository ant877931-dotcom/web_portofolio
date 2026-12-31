import React from 'react';
import { ArrowRight } from 'lucide-react';
import { projectsData } from '../data/portfolioData';

const BENCHMARK_ROWS = [
  {
    id: 'bench-ta',
    projectId: 'ta-project',
    system: 'ta_project',
    proof: 'YOLO26s 960px, 600 det/frame, NCNN FP16 edge target.',
    ariaLabel: 'Inspect ta_project architecture',
  },
  {
    id: 'bench-sentinel',
    projectId: 'sentinel-gateway',
    system: 'sentinel_gateway & lms-v2',
    proof: '2x Caddy HA active-active, passed 60s soak test, zero-downtime failover.',
    ariaLabel: 'Inspect Sentinel Gateway and lms-v2 architecture',
  },
  {
    id: 'bench-watchyou',
    projectId: 'watch-you-flutter',
    system: 'watch_you Edge NVR',
    proof: 'Multi-cam anti-evasion & tamper detection, 188/188 tests passing, 10/10 red-team self-audit.',
    ariaLabel: 'Inspect Watch You Edge NVR architecture',
  },
  {
    id: 'bench-eksakta',
    projectId: 'ta-project',
    system: 'EKSAKTA Journal (2025–2026)',
    proof: 'Non-augmented YOLOv8s vs YOLOv9s, Holm–Bonferroni statistical tests, 40+ citations.',
    ariaLabel: 'Inspect EKSAKTA Journal computer vision architecture',
  },
];

export default function ProjectsSection({ onInspectProject }) {
  const handleInspect = (projectId) => {
    if (!onInspectProject) return;
    const match = projectsData.find((p) => p.id === projectId);
    if (match) onInspectProject(match);
  };

  return (
    <section
      id="projects"
      className="py-24 lg:py-32 bg-white dark:bg-black bg-arch-grid border-b border-black/10 dark:border-white/10 scroll-mt-14"
    >
      <div className="max-w-6xl mx-auto px-6 sm:px-8">
        {/* Spacious Header */}
        <div className="mb-12 sm:mb-14">
          <h2 className="font-sans text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold tracking-[-0.025em] leading-[1.08] text-[#1D1D1F] dark:text-[#F5F5F7]">
            Verified Benchmarks &amp; Research.
          </h2>
          <p className="mt-2.5 text-sm sm:text-base text-[#6E6E73] dark:text-[#A1A1A6]">
            Measured production limits and peer-reviewed computer vision evaluation.
          </p>
        </div>

        {/* Soft Surface Spec List */}
        <div className="rounded-3xl bg-[#F5F5F7] dark:bg-[#111113] border border-black/10 dark:border-white/10 p-2 sm:p-4">
          <ul className="divide-y divide-black/10 dark:divide-white/10">
            {BENCHMARK_ROWS.map((row) => (
              <li
                key={row.id}
                className="px-4 sm:px-6 py-5 sm:py-6 grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-6 md:items-center"
              >
                <div className="md:col-span-3 font-sans text-sm font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                  {row.system}
                </div>

                <p className="md:col-span-7 text-sm sm:text-[15px] text-[#6E6E73] dark:text-[#A1A1A6] leading-relaxed">
                  {row.proof}
                </p>

                <div className="md:col-span-2 md:flex md:justify-end pt-1 md:pt-0">
                  <button
                    type="button"
                    onClick={() => handleInspect(row.projectId)}
                    aria-label={row.ariaLabel}
                    className="inline-flex items-center gap-1.5 min-h-[44px] md:min-h-[38px] px-3 py-1.5 -ml-3 md:ml-0 rounded-full text-sm font-medium text-[#0066CC] dark:text-[#2997FF] hover:bg-black/[0.04] dark:hover:bg-white/[0.06] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] dark:focus-visible:ring-[#2997FF] whitespace-nowrap"
                  >
                    <span>Architecture</span>
                    <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
