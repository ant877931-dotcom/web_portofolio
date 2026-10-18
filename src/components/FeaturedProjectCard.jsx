import React from 'react';
import { ArrowUpRight } from 'lucide-react';

export default function FeaturedProjectCard({ project }) {
  return (
    <article className="p-6 sm:p-8 rounded-xl bg-white dark:bg-brand-dark-surface border border-brand-border dark:border-brand-dark-border transition-colors">
      <div className="max-w-3xl">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
          <h3 className="text-xl sm:text-2xl font-bold text-brand-text dark:text-brand-dark-text tracking-tight">
            {project.title}
          </h3>
          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-medium text-brand-blue dark:text-brand-dark-accent hover:underline"
            >
              <span>GitHub</span>
              <ArrowUpRight className="w-3 h-3" />
            </a>
          )}
        </div>

        <p className="text-sm sm:text-base text-brand-muted dark:text-brand-dark-secondary leading-relaxed mb-4">
          {project.description}
        </p>

        {project.built && project.built.length > 0 && (
          <div className="mb-5">
            <ul className="space-y-1.5">
              {project.built.map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2 text-sm text-brand-text dark:text-[#E5E7EB] leading-normal"
                >
                  <span className="text-brand-blue dark:text-brand-dark-accent mt-0.5 select-none font-bold">
                    &bull;
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Compact Technology Tags */}
        <div className="flex flex-wrap items-center gap-1.5 pt-4 border-t border-brand-border dark:border-brand-dark-border">
          {project.technologies.map((tech) => (
            <span
              key={tech}
              className="text-xs font-mono px-2 py-0.5 rounded bg-brand-surface dark:bg-brand-dark-surface-subtle text-brand-secondary dark:text-brand-dark-secondary border border-brand-border dark:border-brand-dark-border"
            >
              {tech}
            </span>
          ))}
        </div>
      </div>
    </article>
  );
}
