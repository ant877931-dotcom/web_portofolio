import React from 'react';

export default function SectionHeading({
  title,
  description,
  align = 'left'
}) {
  const isCenter = align === 'center';

  return (
    <div className={`mb-10 sm:mb-12 ${isCenter ? 'text-center max-w-2xl mx-auto' : 'max-w-2xl'}`}>
      <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-brand-text dark:text-brand-dark-text">
        {title}
      </h2>
      {description && (
        <p className="mt-2 text-base text-brand-muted dark:text-brand-dark-secondary leading-relaxed">
          {description}
        </p>
      )}
    </div>
  );
}
