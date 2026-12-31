import React, { useState } from 'react';
import { timelineData, stackCategories, stackItems } from '../data/portfolioData';

const DOMAIN_CATEGORIES = stackCategories.filter((cat) => cat !== 'All');

export default function AboutSection() {
  const [activeCategory, setActiveCategory] = useState('All');

  const getCountForCategory = (category) =>
    category === 'All'
      ? stackItems.length
      : stackItems.filter((item) => item.category === category).length;

  const groupedStack =
    activeCategory === 'All'
      ? DOMAIN_CATEGORIES.map((category) => ({
          category,
          items: stackItems.filter((item) => item.category === category),
        }))
      : [
          {
            category: activeCategory,
            items: stackItems.filter((item) => item.category === activeCategory),
          },
        ];

  return (
    <section
      id="about"
      className="py-24 lg:py-32 bg-[#F5F5F7] dark:bg-[#111113] bg-arch-grid border-b border-black/10 dark:border-white/10 scroll-mt-14"
    >
      <div className="max-w-6xl mx-auto px-6 sm:px-8 space-y-20">
        {/* Block 1: Proof & Timeline */}
        <div>
          <div className="mb-10 sm:mb-12">
            <h2 className="font-sans text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold tracking-[-0.025em] leading-[1.08] text-[#1D1D1F] dark:text-[#F5F5F7]">
              Proof &amp; Timeline.
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-[#6E6E73] dark:text-[#A1A1A6]">
              Engineering track record and academic foundation.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {timelineData.map((entry) => (
              <div
                key={entry.period + entry.title}
                className="rounded-3xl bg-white dark:bg-[#0A0A0B] border border-black/10 dark:border-white/10 p-6 flex flex-col justify-between shadow-soft dark:shadow-none"
              >
                <span className="text-xs font-sans font-medium text-[#6E6E73] dark:text-[#A1A1A6] mb-4 tabular-nums">
                  {entry.period}
                </span>
                <div>
                  <h3 className="font-sans text-base font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] leading-snug tracking-[-0.025em]">
                    {entry.title}
                  </h3>
                  <p className="text-sm text-[#6E6E73] dark:text-[#A1A1A6] mt-2 leading-relaxed">
                    {entry.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Block 2: Filterable Stack Matrix */}
        <div>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 mb-7">
            <h3 className="font-sans text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-[#1D1D1F] dark:text-[#F5F5F7]">
              Stack Matrix
            </h3>

            {/* Apple-Style Rounded Pill Filters */}
            <div
              className="flex flex-wrap items-center gap-2"
              role="group"
              aria-label="Filter technologies by category"
            >
              {stackCategories.map((category) => {
                const isSelected = activeCategory === category;
                const count = getCountForCategory(category);
                return (
                  <button
                    key={category}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setActiveCategory(category)}
                    className={`inline-flex items-center justify-center min-h-[44px] sm:min-h-[36px] px-4 py-1.5 rounded-full text-xs font-medium transition-colors ${
                      isSelected
                        ? 'bg-[#0071E3] text-white dark:bg-[#2997FF] dark:text-[#000000]'
                        : 'bg-white dark:bg-[#0A0A0B] border border-black/10 dark:border-white/10 text-[#6E6E73] dark:text-[#A1A1A6] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F7]'
                    }`}
                  >
                    <span>{category}</span>
                    <span
                      className={`ml-1.5 font-sans tabular-nums ${
                        isSelected
                          ? 'text-white/80 dark:text-black/70'
                          : 'text-[#6E6E73] dark:text-[#A1A1A6]'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-3xl bg-white dark:bg-[#0A0A0B] border border-black/10 dark:border-white/10 p-2 sm:p-4 shadow-soft dark:shadow-none divide-y divide-black/10 dark:divide-white/10">
            {groupedStack.map((group) => (
              <div
                key={group.category}
                className="px-4 py-4 sm:px-5 sm:py-5 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6"
              >
                <div className="sm:w-44 shrink-0 flex items-center justify-between sm:justify-start gap-2">
                  <span className="text-sm font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                    {group.category}
                  </span>
                  <span className="text-xs font-sans font-medium tabular-nums text-[#6E6E73] dark:text-[#A1A1A6]">
                    {group.items.length}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {group.items.map((tech) => (
                    <span
                      key={tech.name}
                      className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-sans font-medium bg-[#F5F5F7] dark:bg-[#111113] border border-black/[0.06] dark:border-white/[0.08] text-[#1D1D1F] dark:text-[#F5F5F7]"
                    >
                      {tech.name}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
