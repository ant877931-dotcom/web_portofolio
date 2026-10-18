import React from 'react';
import SectionHeading from '../components/SectionHeading';

const focusAreas = [
  {
    title: 'Hardware meets software',
    description: 'Connecting microcontrollers, sensors, and web applications.'
  },
  {
    title: 'Applied machine learning',
    description: 'Using computer vision to solve practical problems.'
  },
  {
    title: 'Automation',
    description: 'Reducing repetitive media and data-processing tasks with scripts.'
  },
  {
    title: 'Backend systems',
    description: 'Building organized databases and reliable APIs.'
  }
];

export default function AboutSection() {
  return (
    <section id="about" className="py-20 sm:py-24 bg-white dark:bg-brand-dark-bg border-b border-brand-border dark:border-brand-dark-border">
      <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          {/* Left Column: Personal Narrative */}
          <div className="lg:col-span-6">
            <SectionHeading title="A Little About Me" />

            <div className="space-y-4 text-base text-brand-muted dark:text-brand-dark-secondary leading-relaxed">
              <p>
                I am a developer from Bangka Belitung, Indonesia, and a graduate of Politeknik Manufaktur Bangka Belitung. I specialize in bridging the gap between software and physical hardware.
              </p>
              <p>
                My focus is on building practical, reliable systems—whether that means writing Python scripts for computer vision, managing IoT sensor data, or setting up automated backend pipelines. I prefer keeping my code simple, efficient, and easy to maintain.
              </p>
            </div>
          </div>

          {/* Right Column: Clean Focus List (no decorative icon boxes) */}
          <div className="lg:col-span-6 lg:pt-1">
            <div className="space-y-6">
              {focusAreas.map((item) => (
                <div key={item.title} className="pb-5 border-b border-brand-border/60 dark:border-brand-dark-border last:border-b-0 last:pb-0">
                  <h3 className="text-sm font-semibold text-brand-text dark:text-brand-dark-text mb-1">
                    {item.title}
                  </h3>
                  <p className="text-sm text-brand-muted dark:text-brand-dark-secondary leading-relaxed">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
