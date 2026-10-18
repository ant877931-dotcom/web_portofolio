import React from 'react';
import SectionHeading from '../components/SectionHeading';
import { Mail, ArrowUpRight } from 'lucide-react';
import GithubIcon from '../components/GithubIcon';

export default function ContactSection() {
  const email = 'ant877931@gmail.com';
  const githubUrl = 'https://github.com/ant877931-dotcom';

  return (
    <section id="contact" className="py-16 sm:py-20 bg-brand-bg-subtle/50 dark:bg-brand-dark-bg border-b border-brand-border dark:border-brand-dark-border">
      <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-xl">
          <SectionHeading
            title="Let's work together."
            description="Have a project in mind, or just want to say hi? Send me an email or check out my code on GitHub."
          />

          <div className="flex flex-wrap items-center gap-3 mt-6">
            <a
              href={`mailto:${email}`}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium text-white bg-brand-blue hover:bg-brand-blue-hover dark:bg-brand-dark-accent dark:hover:bg-brand-blue transition-colors"
            >
              <Mail className="w-4 h-4" />
              <span>{email}</span>
            </a>

            <a
              href={githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium text-brand-text dark:text-brand-dark-text bg-white dark:bg-brand-dark-surface border border-brand-border dark:border-brand-dark-border hover:border-brand-blue dark:hover:border-brand-dark-accent transition-colors"
            >
              <GithubIcon className="w-4 h-4" />
              <span>GitHub</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-brand-muted dark:text-brand-dark-muted" />
            </a>
          </div>

          <p className="mt-8 text-xs text-brand-muted dark:text-brand-dark-muted">
            Bangka Belitung, Indonesia
          </p>
        </div>
      </div>
    </section>
  );
}
