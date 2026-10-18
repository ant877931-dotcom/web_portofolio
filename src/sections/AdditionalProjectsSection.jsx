import React from 'react';
import SectionHeading from '../components/SectionHeading';
import ProjectCard from '../components/ProjectCard';
import { additionalProjects } from '../data/projects';

export default function AdditionalProjectsSection() {
  return (
    <section className="py-16 sm:py-20 bg-brand-bg-subtle/50 dark:bg-brand-dark-bg border-b border-brand-border dark:border-brand-dark-border">
      <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          title="Other Projects"
          description="Other systems, tools, and interfaces I have built."
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {additionalProjects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      </div>
    </section>
  );
}
