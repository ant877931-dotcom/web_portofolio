import React from 'react';

export default function StageSkeleton({ label = 'Loading 3D Stage', icon: Icon, heightClass = 'h-[280px] sm:h-[320px]' }) {
  return (
    <div
      className={`w-full ${heightClass} rounded-xl border border-black/10 dark:border-white/10 bg-[#F5F5F7] dark:bg-[#111113] flex flex-col items-center justify-center gap-2.5 select-none`}
      role="status"
      aria-label={label}
    >
      {Icon && (
        <Icon
          className="w-6 h-6 text-[#6E6E73] dark:text-[#A1A1A6] opacity-70"
          aria-hidden="true"
        />
      )}
      <span className="text-xs font-sans font-medium text-[#6E6E73] dark:text-[#A1A1A6]">
        {label}
      </span>
    </div>
  );
}
