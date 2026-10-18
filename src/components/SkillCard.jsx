import React from 'react';

export default function SkillCard({ group }) {
  return (
    <div className="p-6 sm:p-7 rounded-xl bg-white dark:bg-brand-dark-surface border border-brand-border dark:border-brand-dark-border transition-colors">
      <h3 className="text-lg font-semibold text-brand-text dark:text-brand-dark-text tracking-tight mb-2">
        {group.title}
      </h3>
      <p className="text-sm text-brand-muted dark:text-brand-dark-secondary leading-relaxed mb-4">
        {group.description}
      </p>
      <div className="text-xs sm:text-sm text-brand-secondary dark:text-brand-dark-secondary font-mono leading-relaxed">
        {group.items.join(' · ')}
      </div>
    </div>
  );
}
