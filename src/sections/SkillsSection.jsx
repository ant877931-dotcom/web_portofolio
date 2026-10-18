import React from 'react';
import SectionHeading from '../components/SectionHeading';
import SkillCard from '../components/SkillCard';
import { skillGroups } from '../data/skills';

export default function SkillsSection() {
  return (
    <section id="expertise" className="py-20 sm:py-24 bg-brand-bg-subtle/50 dark:bg-brand-dark-bg border-b border-brand-border dark:border-brand-dark-border">
      <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          title="What I Work With"
          description="Core technologies and tools I use to build systems."
        />

        {/* 4 Groups in a clean 2-column layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {skillGroups.map((group) => (
            <SkillCard key={group.id} group={group} />
          ))}
        </div>
      </div>
    </section>
  );
}
