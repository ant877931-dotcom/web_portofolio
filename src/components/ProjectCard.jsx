import React from 'react';
import { ArrowUpRight } from 'lucide-react';

export default function ProjectCard({ project }) {
  return (
    <div className="flex flex-col justify-between h-full rounded-xl bg-white dark:bg-brand-dark-surface border border-brand-border dark:border-brand-dark-border p-5 transition-colors">
      <div>
        <div className="flex items-center justify-between gap-2 mb-2">
          <h3 className="text-base font-semibold text-brand-text dark:text-brand-dark-text">
            {project.title}
          </h3>
          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-brand-muted hover:text-brand-blue dark:text-brand-dark-muted dark:hover:text-brand-dark-accent transition-colors"
              aria-label={`View ${project.title} on GitHub`}
            >
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          )}
        </div>

        <p className="text-sm text-brand-muted dark:text-brand-dark-secondary leading-relaxed mb-4">
          {project.description}
        </p>
      </div>

      <div className="pt-3 border-t border-brand-border dark:border-brand-dark-border">
        <div className="flex flex-wrap gap-1.5">
          {project.technologies.map((tech) => (
            <span
              key={tech}
              className="text-[11px] font-mono px-2 py-0.5 rounded bg-brand-surface dark:bg-brand-dark-surface-subtle text-brand-secondary dark:text-brand-dark-secondary border border-brand-border dark:border-brand-dark-border"
            >
              {tech}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
