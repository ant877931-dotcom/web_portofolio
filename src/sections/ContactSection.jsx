import React, { useState, useRef, useEffect } from 'react';
import { Mail, Copy, Check, AlertCircle, ArrowUpRight, FileText } from 'lucide-react';
import GithubIcon from '../components/GithubIcon';
import { profileData } from '../data/portfolioData';

export default function ContactSection() {
  const [copyStatus, setCopyStatus] = useState('idle'); // 'idle' | 'copied' | 'error'
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopyEmail = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(profileData.email);
      } else {
        const tempInput = document.createElement('textarea');
        tempInput.value = profileData.email;
        tempInput.setAttribute('readonly', '');
        tempInput.style.position = 'absolute';
        tempInput.style.left = '-9999px';
        document.body.appendChild(tempInput);
        tempInput.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(tempInput);
        if (!ok) {
          throw new Error('execCommand returned false');
        }
      }
      setCopyStatus('copied');
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopyStatus('idle'), 2400);
    } catch {
      setCopyStatus('error');
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopyStatus('idle'), 4500);
    }
  };

  return (
    <section
      id="contact"
      className="py-24 lg:py-32 bg-white dark:bg-black bg-arch-grid border-b border-black/10 dark:border-white/10 scroll-mt-14"
    >
      <div className="max-w-6xl mx-auto px-6 sm:px-8">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="font-sans text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold tracking-[-0.025em] leading-[1.08] text-[#1D1D1F] dark:text-[#F5F5F7]">
            Let&apos;s build something reliable.
          </h2>
          <p className="mt-4 text-base sm:text-lg text-[#6E6E73] dark:text-[#A1A1A6]">
            Available 20–30 hrs/week starting mid-January 2027 for remote contract or part-time roles.
          </p>

          {/* Pill Actions */}
          <div className="flex flex-wrap items-center justify-center gap-3 mt-9">
            {/* Primary Email + One-Click Copy Pill */}
            <div className="inline-flex items-stretch rounded-full bg-[#0071E3] text-white">
              <a
                href={`mailto:${profileData.email}`}
                className="inline-flex items-center gap-2 min-h-[44px] pl-5 pr-4 py-2.5 rounded-l-full text-sm font-medium hover:bg-[#0077ED] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] dark:focus-visible:ring-[#2997FF] focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-black focus-visible:relative focus-visible:z-10"
              >
                <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{profileData.email}</span>
              </a>
              <button
                type="button"
                onClick={handleCopyEmail}
                aria-label="Copy email address"
                title="Copy email address"
                className="inline-flex items-center justify-center gap-1.5 min-w-[92px] min-h-[44px] pl-3 pr-4 py-2.5 rounded-r-full text-xs font-sans font-semibold border-l border-white/20 hover:bg-[#0077ED] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] dark:focus-visible:ring-[#2997FF] focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-black focus-visible:relative focus-visible:z-10"
              >
                {copyStatus === 'copied' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-200 shrink-0" aria-hidden="true" />
                    <span>Copied!</span>
                  </>
                ) : copyStatus === 'error' ? (
                  <>
                    <AlertCircle className="w-3.5 h-3.5 text-amber-200 shrink-0" aria-hidden="true" />
                    <span>Failed</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>

            {/* Secondary GitHub Pill */}
            <a
              href={profileData.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full text-sm font-medium text-[#1D1D1F] dark:text-[#F5F5F7] bg-[#F5F5F7] dark:bg-[#111113] border border-black/10 dark:border-white/10 hover:bg-[#E8E8ED] dark:hover:bg-[#1D1D1F] transition-colors"
            >
              <GithubIcon className="w-4 h-4 shrink-0" />
              <span>GitHub {profileData.githubHandle}</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#6E6E73] dark:text-[#A1A1A6] shrink-0" aria-hidden="true" />
              <span className="sr-only"> (opens in new tab)</span>
            </a>

            {/* View / Print CV Link */}
            <a
              href={profileData.cvUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full text-sm font-medium text-[#0066CC] dark:text-[#2997FF] hover:underline transition-colors"
            >
              <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>View / Print CV</span>
              <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="sr-only"> (opens in new tab)</span>
            </a>
          </div>

          {/* Accessible Live Feedback */}
          <div aria-live="polite" className="min-h-[20px] mt-3">
            {copyStatus === 'copied' && (
              <p className="text-xs font-sans font-medium text-emerald-700 dark:text-emerald-400">
                Copied {profileData.email} to clipboard.
              </p>
            )}
            {copyStatus === 'error' && (
              <p className="text-xs font-sans font-medium text-amber-800 dark:text-amber-300">
                Clipboard access blocked — select and copy {profileData.email} manually.
              </p>
            )}
          </div>

          {/* Meta Line */}
          <p className="mt-6 text-xs font-sans font-medium text-[#6E6E73] dark:text-[#A1A1A6]">
            {profileData.locationMeta}
          </p>
        </div>
      </div>
    </section>
  );
}
