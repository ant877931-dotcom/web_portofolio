import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  X,
  ArrowUpRight,
  Lock,
  Mail,
  Play,
  Square,
  Copy,
  Check,
} from 'lucide-react';
import GithubIcon from './GithubIcon';
import { profileData } from '../data/portfolioData';
import usePrefersReducedMotion from '../hooks/usePrefersReducedMotion';

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

const CODE_KEYWORDS = new Set([
  'func',
  'return',
  'if',
  'else',
  'elif',
  'for',
  'in',
  'class',
  'def',
  'nil',
  'None',
  'not',
  'and',
  'or',
  'final',
  'async',
  'await',
  'Future',
  'String',
  'File',
  'int',
  'int64',
  'string',
  'error',
  'self',
  'this',
]);

const TOKEN_REGEX =
  /(#.*$|\/\/.*$|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b\d+(?:\.\d+)?\b|\b[A-Za-z_][A-Za-z0-9_]*\b)/gm;

function renderHighlightedLine(line, lineIdx) {
  if (!line) return '\n';

  const parts = [];
  let lastIndex = 0;
  TOKEN_REGEX.lastIndex = 0;
  let match;

  while ((match = TOKEN_REGEX.exec(line)) !== null) {
    if (match.index > lastIndex) {
      parts.push(line.slice(lastIndex, match.index));
    }

    const token = match[0];
    let className = '';

    if (token.startsWith('#') || token.startsWith('//')) {
      className = 'text-[#6E6E73] dark:text-[#8E8E93] italic';
    } else if (token.startsWith('"') || token.startsWith("'")) {
      className = 'text-[#0B6E4F] dark:text-[#5AD6A0]';
    } else if (/^\d/.test(token)) {
      className = 'text-[#9A5B00] dark:text-[#FFB340]';
    } else if (CODE_KEYWORDS.has(token)) {
      className = 'text-[#0055B8] dark:text-[#5AC8FA] font-medium';
    }

    if (className) {
      parts.push(
        <span key={`${lineIdx}-${match.index}`} className={className}>
          {token}
        </span>
      );
    } else {
      parts.push(token);
    }

    lastIndex = TOKEN_REGEX.lastIndex;
  }

  if (lastIndex < line.length) {
    parts.push(line.slice(lastIndex));
  }

  return parts;
}

export default function ArchitectureDrawer({ project, onClose }) {
  const panelRef = useRef(null);
  const closeBtnRef = useRef(null);
  const openerRef = useRef(null);
  const onCloseRef = useRef(onClose);
  const copyTimerRef = useRef(null);

  const reducedMotion = usePrefersReducedMotion();

  const [activeHop, setActiveHop] = useState(0);
  const [isTracing, setIsTracing] = useState(false);
  const [activeTab, setActiveTab] = useState('specs');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  // Reset interactive drawer state when switching or opening a project
  useEffect(() => {
    setActiveHop(0);
    setIsTracing(false);
    setActiveTab('specs');
    setCopied(false);
    if (copyTimerRef.current) {
      clearTimeout(copyTimerRef.current);
      copyTimerRef.current = null;
    }
  }, [project?.id]);

  // Sequential pipeline tracer timer
  useEffect(() => {
    if (!project || !isTracing) return;

    const totalHops = project.flow?.length || 0;
    if (totalHops <= 1) {
      setIsTracing(false);
      return;
    }

    const stepMs = reducedMotion ? 1100 : 1250;
    const timer = window.setTimeout(() => {
      setActiveHop((prev) => {
        if (prev + 1 >= totalHops) {
          setIsTracing(false);
          return prev;
        }
        return prev + 1;
      });
    }, stepMs);

    return () => window.clearTimeout(timer);
  }, [project, isTracing, activeHop, reducedMotion]);

  // Focus trap, body scroll lock, and Escape dismissal
  useEffect(() => {
    if (!project) return;

    openerRef.current = document.activeElement;

    const focusTimer = requestAnimationFrame(() => {
      closeBtnRef.current?.focus();
    });

    const prevOverflow = document.body.style.overflow;
    const prevPaddingRight = document.body.style.paddingRight;
    const beforeWidth = document.body.clientWidth;
    document.body.style.overflow = 'hidden';
    const widthDelta = document.body.clientWidth - beforeWidth;
    if (widthDelta > 0) {
      document.body.style.paddingRight = `${widthDelta}px`;
    }

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCloseRef.current?.();
        return;
      }

      if (e.key === 'Tab' && panelRef.current) {
        const focusables = Array.from(
          panelRef.current.querySelectorAll(FOCUSABLE_SELECTOR)
        );
        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (e.shiftKey) {
          if (
            document.activeElement === first ||
            !panelRef.current.contains(document.activeElement)
          ) {
            e.preventDefault();
            last.focus();
          }
        } else if (
          document.activeElement === last ||
          !panelRef.current.contains(document.activeElement)
        ) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      cancelAnimationFrame(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
      document.body.style.paddingRight = prevPaddingRight;
      if (openerRef.current && typeof openerRef.current.focus === 'function') {
        openerRef.current.focus();
      }
    };
  }, [project]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handleToggleTrace = useCallback(() => {
    if (!project?.flow?.length) return;
    if (isTracing) {
      setIsTracing(false);
    } else {
      setActiveHop(0);
      setIsTracing(true);
    }
  }, [isTracing, project]);

  const handleSelectHop = useCallback((index) => {
    setIsTracing(false);
    setActiveHop(index);
  }, []);

  const handleCopySnippet = useCallback(async () => {
    const code = project?.snippet?.code;
    if (!code) return;

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(code);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = code;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setCopied(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }, [project]);

  if (!project) return null;

  const isPrivateRepo = project.repoVisibility === 'private';
  const flowNodes = project.flow || [];
  const safeActiveHop = Math.min(activeHop, Math.max(flowNodes.length - 1, 0));
  const currentNode = flowNodes[safeActiveHop];
  const progressPercent =
    flowNodes.length > 1 ? (safeActiveHop / (flowNodes.length - 1)) * 100 : 0;

  const keyMetrics =
    project.keyMetrics ||
    (project.metrics || []).slice(0, 3).map((m) => ({ value: m, label: 'Spec' }));

  const specRows = project.specs || [];
  const snippetLines = (project.snippet?.code || '').split('\n');

  return (
    <div
      className="fixed inset-0 z-[100] flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-project-title"
    >
      {/* Frosted Backdrop */}
      <div
        className="fixed inset-0 bg-black/45 dark:bg-black/65 backdrop-blur-sm animate-drawer-backdrop-in"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Apple Hardware Showcase Slide-Over Sheet */}
      <aside
        ref={panelRef}
        className="relative z-10 w-full max-w-2xl h-full sm:rounded-l-3xl bg-white/95 dark:bg-[#0C0C0E]/95 backdrop-blur-2xl border-l border-black/10 dark:border-white/10 shadow-2xl flex flex-col overflow-hidden animate-drawer-slide-in"
      >
        {/* Top Header */}
        <div className="flex items-start justify-between gap-4 px-5 sm:px-7 pt-6 pb-5 border-b border-black/10 dark:border-white/10">
          <div className="min-w-0">
            <h3
              id="drawer-project-title"
              className="font-sans text-xl sm:text-2xl font-semibold tracking-[-0.025em] text-[#1D1D1F] dark:text-[#F5F5F7] leading-tight"
            >
              {project.title}
            </h3>
            <p className="font-sans text-xs sm:text-sm text-[#6E6E73] dark:text-[#A1A1A6] mt-1">
              {project.subtitle}
            </p>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close architecture drawer"
            className="inline-flex items-center justify-center w-11 h-11 min-w-[44px] min-h-[44px] -mr-2 -mt-2 rounded-full text-[#6E6E73] dark:text-[#A1A1A6] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F7] transition-colors shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] dark:focus-visible:ring-[#2997FF]"
          >
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-black/[0.05] dark:bg-white/[0.08] hover:bg-black/[0.09] dark:hover:bg-white/[0.14] transition-colors">
              <X className="w-4 h-4" aria-hidden="true" />
            </span>
          </button>
        </div>

        {/* 3-Column Apple Tech-Spec Key-Metrics Strip */}
        <div className="grid grid-cols-3 divide-x divide-black/10 dark:divide-white/10 border-b border-black/10 dark:border-white/10 bg-black/[0.015] dark:bg-white/[0.02]">
          {keyMetrics.map((item) => (
            <div
              key={`${item.value}-${item.label}`}
              className="px-3 sm:px-6 py-3.5 sm:py-4 min-w-0"
            >
              <div className="font-mono tabular-nums text-sm sm:text-lg font-semibold tracking-[-0.02em] text-[#1D1D1F] dark:text-[#F5F5F7] truncate">
                {item.value}
              </div>
              <div className="font-sans text-[11px] sm:text-xs text-[#6E6E73] dark:text-[#A1A1A6] mt-0.5 leading-snug">
                {item.label}
              </div>
            </div>
          ))}
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-7 py-6 space-y-7">
          {/* Interactive System Pipeline Tracer */}
          <section aria-labelledby="drawer-pipeline-heading">
            <div className="flex items-center justify-between gap-3 mb-4">
              <div>
                <h4
                  id="drawer-pipeline-heading"
                  className="font-sans text-xs uppercase tracking-[0.08em] font-semibold text-[#6E6E73] dark:text-[#A1A1A6]"
                >
                  System Pipeline
                </h4>
              </div>
              <button
                type="button"
                onClick={handleToggleTrace}
                aria-pressed={isTracing}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-full text-xs font-sans font-medium border border-black/10 dark:border-white/15 bg-white dark:bg-white/[0.05] text-[#1D1D1F] dark:text-[#F5F5F7] hover:border-[#0071E3] dark:hover:border-[#2997FF] hover:text-[#0066CC] dark:hover:text-[#2997FF] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] dark:focus-visible:ring-[#2997FF]"
              >
                {isTracing ? (
                  <>
                    <Square className="w-3 h-3 fill-current" aria-hidden="true" />
                    <span>Stop Trace</span>
                  </>
                ) : (
                  <>
                    <span>Trace Flow</span>
                    <Play className="w-3 h-3 fill-current" aria-hidden="true" />
                  </>
                )}
              </button>
            </div>

            {/* Desktop Horizontal Interactive Rail */}
            <div className="hidden sm:block pt-2 pb-1">
              <div className="relative">
                {/* Base hairline track */}
                <div
                  className="absolute top-[22px] left-[10%] right-[10%] h-[2px] bg-black/10 dark:bg-white/10 rounded-full overflow-hidden"
                  aria-hidden="true"
                >
                  {/* Active progress fill */}
                  <div
                    className="h-full bg-[#0071E3] dark:bg-[#2997FF] transition-all duration-300 ease-out"
                    style={{ width: `${progressPercent}%` }}
                  />
                  {/* Traveling signal pulse */}
                  {!reducedMotion && isTracing && (
                    <div className="absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-[#0071E3] dark:via-[#66B2FF] to-transparent animate-pipeline-pulse" />
                  )}
                </div>

                <div
                  className="relative grid gap-2"
                  style={{
                    gridTemplateColumns: `repeat(${flowNodes.length}, minmax(0, 1fr))`,
                  }}
                >
                  {flowNodes.map((node, index) => {
                    const isActive = index === safeActiveHop;
                    const isPassed = index < safeActiveHop;

                    return (
                      <button
                        key={node.label}
                        type="button"
                        onClick={() => handleSelectHop(index)}
                        aria-current={isActive ? 'step' : undefined}
                        className="group flex flex-col items-center text-center min-h-[44px] py-1 px-1 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] dark:focus-visible:ring-[#2997FF]"
                      >
                        <span
                          className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center font-mono text-[11px] font-medium tabular-nums transition-all duration-200 ${
                            isActive
                              ? 'bg-[#0071E3] dark:bg-[#2997FF] text-white dark:text-[#0C0C0E] ring-4 ring-[#0071E3]/20 dark:ring-[#2997FF]/25 scale-105'
                              : isPassed
                                ? 'bg-white dark:bg-[#161618] text-[#0066CC] dark:text-[#2997FF] border-2 border-[#0071E3] dark:border-[#2997FF]'
                                : 'bg-white dark:bg-[#161618] text-[#6E6E73] dark:text-[#A1A1A6] border border-black/15 dark:border-white/15 group-hover:border-black/35 dark:group-hover:border-white/35'
                          }`}
                        >
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        <span
                          className={`mt-2.5 font-sans text-xs leading-tight transition-colors ${
                            isActive
                              ? 'font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]'
                              : 'font-medium text-[#6E6E73] dark:text-[#A1A1A6] group-hover:text-[#1D1D1F] dark:group-hover:text-[#F5F5F7]'
                          }`}
                        >
                          {node.shortLabel || node.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Mobile Vertical Interactive Rail */}
            <div className="sm:hidden relative pl-1">
              <div
                className="absolute left-[19px] top-5 bottom-5 w-[2px] bg-black/10 dark:bg-white/10"
                aria-hidden="true"
              >
                <div
                  className="w-full bg-[#0071E3] dark:bg-[#2997FF] transition-all duration-300 ease-out"
                  style={{ height: `${progressPercent}%` }}
                />
              </div>

              <div className="space-y-1">
                {flowNodes.map((node, index) => {
                  const isActive = index === safeActiveHop;
                  const isPassed = index < safeActiveHop;

                  return (
                    <button
                      key={node.label}
                      type="button"
                      onClick={() => handleSelectHop(index)}
                      aria-current={isActive ? 'step' : undefined}
                      className={`w-full min-h-[44px] flex items-center gap-3 pr-3 py-1.5 rounded-xl text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] dark:focus-visible:ring-[#2997FF] ${
                        isActive
                          ? 'bg-black/[0.035] dark:bg-white/[0.05]'
                          : 'hover:bg-black/[0.02] dark:hover:bg-white/[0.03]'
                      }`}
                    >
                      <span
                        className={`relative z-10 w-8 h-8 rounded-full shrink-0 flex items-center justify-center font-mono text-[11px] font-medium tabular-nums transition-colors ${
                          isActive
                            ? 'bg-[#0071E3] dark:bg-[#2997FF] text-white dark:text-[#0C0C0E] ring-4 ring-[#0071E3]/20 dark:ring-[#2997FF]/25'
                            : isPassed
                              ? 'bg-white dark:bg-[#161618] text-[#0066CC] dark:text-[#2997FF] border-2 border-[#0071E3] dark:border-[#2997FF]'
                              : 'bg-white dark:bg-[#161618] text-[#6E6E73] dark:text-[#A1A1A6] border border-black/15 dark:border-white/15'
                        }`}
                      >
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div
                          className={`font-sans text-sm leading-tight truncate ${
                            isActive
                              ? 'font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]'
                              : 'font-medium text-[#6E6E73] dark:text-[#A1A1A6]'
                          }`}
                        >
                          {node.label}
                        </div>
                        <div className="font-mono text-[11px] text-[#6E6E73] dark:text-[#A1A1A6] truncate mt-0.5">
                          {node.protocol || node.sub}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Hop Inspector Card */}
            {currentNode && (
              <div
                aria-live="polite"
                className="mt-4 rounded-2xl bg-[#F5F5F7]/85 dark:bg-white/[0.035] border border-black/10 dark:border-white/10 p-4"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <div className="flex items-baseline gap-2 min-w-0">
                    <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#0066CC] dark:text-[#2997FF] tabular-nums shrink-0">
                      Hop {String(safeActiveHop + 1).padStart(2, '0')}/
                      {String(flowNodes.length).padStart(2, '0')}
                    </span>
                    <span className="font-sans text-sm font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                      {currentNode.label}
                    </span>
                  </div>
                  <div className="font-mono text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
                    {currentNode.protocol || currentNode.sub}
                    {currentNode.metric ? ` · ${currentNode.metric}` : ''}
                  </div>
                </div>
                <p className="mt-2 font-sans text-sm text-[#1D1D1F] dark:text-[#D2D2D7] leading-relaxed">
                  {currentNode.detail || currentNode.sub}
                </p>
              </div>
            )}
          </section>

          {/* Segmented Tab View: Specifications | Implementation */}
          <section aria-label="Technical details">
            <div
              role="tablist"
              aria-label="Architecture view"
              className="grid grid-cols-2 p-1 rounded-xl bg-black/[0.05] dark:bg-white/[0.07] border border-black/[0.06] dark:border-white/[0.06]"
            >
              <button
                type="button"
                role="tab"
                id="tab-specifications"
                aria-selected={activeTab === 'specs'}
                aria-controls="panel-specifications"
                onClick={() => setActiveTab('specs')}
                className={`min-h-[40px] rounded-lg px-3 py-2 font-sans text-xs sm:text-sm font-medium transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] dark:focus-visible:ring-[#2997FF] ${
                  activeTab === 'specs'
                    ? 'bg-white dark:bg-[#1C1C1E] text-[#1D1D1F] dark:text-[#F5F5F7] shadow-sm'
                    : 'text-[#6E6E73] dark:text-[#A1A1A6] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F7]'
                }`}
              >
                Specifications
              </button>
              <button
                type="button"
                role="tab"
                id="tab-implementation"
                aria-selected={activeTab === 'implementation'}
                aria-controls="panel-implementation"
                onClick={() => setActiveTab('implementation')}
                className={`min-h-[40px] rounded-lg px-3 py-2 font-sans text-xs sm:text-sm font-medium transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] dark:focus-visible:ring-[#2997FF] ${
                  activeTab === 'implementation'
                    ? 'bg-white dark:bg-[#1C1C1E] text-[#1D1D1F] dark:text-[#F5F5F7] shadow-sm'
                    : 'text-[#6E6E73] dark:text-[#A1A1A6] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F7]'
                }`}
              >
                Implementation
              </button>
            </div>

            {/* Tab 1: Specifications (Apple 2-column hairline spec table) */}
            {activeTab === 'specs' && (
              <div
                role="tabpanel"
                id="panel-specifications"
                aria-labelledby="tab-specifications"
                className="mt-4"
              >
                <dl className="border-t border-b border-black/10 dark:border-white/10 divide-y divide-black/10 dark:divide-white/10">
                  {specRows.map((row) => (
                    <div
                      key={row.category}
                      className="py-3.5 grid grid-cols-1 sm:grid-cols-[140px_1fr] gap-1 sm:gap-5 items-baseline"
                    >
                      <dt className="font-sans text-xs font-medium text-[#6E6E73] dark:text-[#A1A1A6]">
                        {row.category}
                      </dt>
                      <dd className="font-sans text-sm text-[#1D1D1F] dark:text-[#F5F5F7] leading-relaxed">
                        {row.value}
                      </dd>
                    </div>
                  ))}
                  {project.stack && project.stack.length > 0 && (
                    <div className="py-3.5 grid grid-cols-1 sm:grid-cols-[140px_1fr] gap-1 sm:gap-5 items-baseline">
                      <dt className="font-sans text-xs font-medium text-[#6E6E73] dark:text-[#A1A1A6]">
                        Stack
                      </dt>
                      <dd className="font-sans text-sm text-[#1D1D1F] dark:text-[#F5F5F7] leading-relaxed">
                        {project.stack.join(' · ')}
                      </dd>
                    </div>
                  )}
                </dl>
              </div>
            )}

            {/* Tab 2: Implementation (Read-only IBM Plex Mono snippet + Copy) */}
            {activeTab === 'implementation' && project.snippet && (
              <div
                role="tabpanel"
                id="panel-implementation"
                aria-labelledby="tab-implementation"
                className="mt-4"
              >
                <div className="rounded-2xl border border-black/10 dark:border-white/10 bg-[#F5F5F7]/90 dark:bg-[#141416] overflow-hidden">
                  <div className="flex items-center justify-between gap-3 px-4 py-2 border-b border-black/10 dark:border-white/10">
                    <div className="font-mono text-xs text-[#6E6E73] dark:text-[#A1A1A6] truncate">
                      {project.snippet.filename} · {project.snippet.language}
                    </div>
                    <button
                      type="button"
                      onClick={handleCopySnippet}
                      className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-lg font-sans text-xs font-medium text-[#1D1D1F] dark:text-[#F5F5F7] bg-white dark:bg-white/[0.08] border border-black/10 dark:border-white/10 hover:border-[#0071E3] dark:hover:border-[#2997FF] transition-colors shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] dark:focus-visible:ring-[#2997FF]"
                    >
                      {copied ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#0B6E4F] dark:text-[#5AD6A0]" aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Copy snippet</span>
                        </>
                      )}
                    </button>
                  </div>

                  <pre className="p-4 overflow-x-auto font-mono text-[12px] sm:text-[12.5px] leading-[1.65] text-[#1D1D1F] dark:text-[#E5E5EA] tabular-nums">
                    <code>
                      {snippetLines.map((line, idx) => (
                        <div key={idx} className="whitespace-pre">
                          {renderHighlightedLine(line, idx)}
                        </div>
                      ))}
                    </code>
                  </pre>

                  {project.snippet.caption && (
                    <div className="px-4 py-2.5 border-t border-black/10 dark:border-white/10 font-sans text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
                      {project.snippet.caption}
                    </div>
                  )}
                </div>
              </div>
            )}
          </section>

          {/* Understated Private Repo Disclosure (Single Hairline Row) */}
          {isPrivateRepo && project.repoNote && (
            <div className="pt-4 border-t border-black/10 dark:border-white/10 flex items-start gap-2 text-xs font-sans text-[#6E6E73] dark:text-[#A1A1A6]">
              <Lock className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{project.repoNote}</span>
            </div>
          )}
        </div>

        {/* Footer CTA */}
        <div className="px-5 sm:px-7 py-4 border-t border-black/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] sm:min-h-[38px] px-4 py-2 rounded-full font-sans text-xs font-medium text-[#6E6E73] dark:text-[#A1A1A6] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F7] bg-black/[0.04] dark:bg-white/[0.08] hover:bg-black/[0.08] dark:hover:bg-white/[0.12] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] dark:focus-visible:ring-[#2997FF]"
          >
            Close [ESC]
          </button>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 min-h-[44px] sm:min-h-[38px] px-4 py-2 rounded-full font-sans text-xs sm:text-sm font-medium text-[#1D1D1F] dark:text-[#F5F5F7] bg-black/[0.04] dark:bg-white/[0.08] hover:bg-black/[0.08] dark:hover:bg-white/[0.12] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] dark:focus-visible:ring-[#2997FF]"
            >
              <GithubIcon className="w-4 h-4 shrink-0" />
              <span>GitHub Profile</span>
              <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="sr-only"> (opens in new tab)</span>
            </a>

            {isPrivateRepo ? (
              <a
                href={`mailto:${profileData.email}?subject=${encodeURIComponent(
                  `Architecture Walkthrough Request: ${project.title} (${project.subtitle})`
                )}&body=${encodeURIComponent(
                  `Hi Muhammad,\n\nI reviewed ${project.title} (${project.subtitle}) on your portfolio and would like to request an architecture walkthrough or code sample.\n\nBest regards,`
                )}`}
                className="inline-flex items-center gap-2 min-h-[44px] sm:min-h-[38px] px-5 py-2 rounded-full font-sans text-xs sm:text-sm font-medium text-white bg-[#0071E3] hover:bg-[#0077ED] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#0C0C0E]"
              >
                <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Request Walkthrough</span>
              </a>
            ) : (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 min-h-[44px] sm:min-h-[38px] px-5 py-2 rounded-full font-sans text-xs sm:text-sm font-medium text-white bg-[#0071E3] hover:bg-[#0077ED] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#0C0C0E]"
              >
                <GithubIcon className="w-4 h-4 shrink-0" />
                <span>View on GitHub</span>
                <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="sr-only"> (opens in new tab)</span>
              </a>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}
