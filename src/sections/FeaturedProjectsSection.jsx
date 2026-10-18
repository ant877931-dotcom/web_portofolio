import React from 'react';
import SectionHeading from '../components/SectionHeading';
import FeaturedProjectCard from '../components/FeaturedProjectCard';
import { featuredProjects } from '../data/projects';

export default function FeaturedProjectsSection() {
  return (
    <section id="projects" className="py-20 sm:py-24 bg-white dark:bg-brand-dark-bg border-b border-brand-border dark:border-brand-dark-border">
      <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          title="Featured Projects"
          description="Real systems and applications I have built."
        />

        <div className="space-y-6 sm:space-y-8">
          {featuredProjects.map((project) => (
            <FeaturedProjectCard key={project.id} project={project} />
          ))}
        </div>
      </div>
    </section>
  );
}
