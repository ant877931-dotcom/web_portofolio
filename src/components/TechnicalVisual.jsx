import React from 'react';
import { 
  Camera, 
  Cpu, 
  Database, 
  Radio, 
  Video, 
  Volume2, 
  Layers, 
  ArrowRight, 
  Activity, 
  Server,
  FileCheck
} from 'lucide-react';

export function AeroponicsVisual() {
  return (
    <div className="w-full bg-brand-bg-subtle dark:bg-[#111C30] rounded-xl border border-brand-border dark:border-[#334155] p-4 sm:p-5 font-mono text-xs select-none">
      {/* Header bar */}
      <div className="flex items-center justify-between border-b border-brand-border dark:border-[#334155] pb-3 mb-4">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
          <span className="font-semibold text-brand-navy dark:text-[#F8FAFC]">SYSTEM: CV-AEROPONICS-MONITOR</span>
        </div>
        <span className="text-[11px] text-brand-muted dark:text-[#94A3B8] px-2 py-0.5 rounded bg-brand-surface dark:bg-[#1E293B] border border-brand-border dark:border-[#334155]">
          PIPELINE v1.4
        </span>
      </div>

      {/* Schematic Flow */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
        {/* Step 1: Capture */}
        <div className="bg-white dark:bg-[#1E293B] p-3 rounded-lg border border-brand-border dark:border-[#334155] flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] text-brand-muted dark:text-[#94A3B8] uppercase">Stage 01</span>
            <Camera className="w-4 h-4 text-brand-blue dark:text-[#3B82F6]" />
          </div>
          <p className="font-bold text-brand-navy dark:text-[#F8FAFC] text-[13px] mb-1">Image Ingestion</p>
          <p className="text-[11px] text-brand-muted dark:text-[#94A3B8] font-sans leading-tight">
            Pakcoy canopy imaging &amp; lighting normalization
          </p>
          <div className="mt-2 text-[10px] text-brand-blue dark:text-[#3B82F6] bg-brand-surface dark:bg-[#111C30] px-1.5 py-0.5 rounded inline-block font-mono border border-brand-blue/20 dark:border-[#3B82F6]/30">
            RES: 1920x1080 RAW
          </div>
        </div>

        {/* Step 2: Python CV Engine */}
        <div className="bg-white dark:bg-[#1E293B] p-3 rounded-lg border border-brand-blue/30 dark:border-[#3B82F6]/40 bg-brand-surface/20 dark:bg-[#263449]/40 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] text-brand-blue dark:text-[#3B82F6] font-bold uppercase">Stage 02 (AI)</span>
            <Cpu className="w-4 h-4 text-brand-blue dark:text-[#3B82F6]" />
          </div>
          <p className="font-bold text-brand-navy dark:text-[#F8FAFC] text-[13px] mb-1">Python CV Engine</p>
          <p className="text-[11px] text-brand-muted dark:text-[#94A3B8] font-sans leading-tight">
            Leaf segmentation, chlorosis &amp; disease symptom detection
          </p>
          <div className="mt-2 text-[10px] text-brand-navy dark:text-[#F8FAFC] bg-brand-surface dark:bg-[#111C30] px-1.5 py-0.5 rounded inline-block font-mono font-medium border border-brand-border dark:border-[#334155]">
            CV PIPELINE: ACTIVE
          </div>
        </div>

        {/* Step 3: Firebase Sync */}
        <div className="bg-white dark:bg-[#1E293B] p-3 rounded-lg border border-brand-border dark:border-[#334155] flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] text-brand-muted dark:text-[#94A3B8] uppercase">Stage 03</span>
            <Database className="w-4 h-4 text-brand-blue dark:text-[#3B82F6]" />
          </div>
          <p className="font-bold text-brand-navy dark:text-[#F8FAFC] text-[13px] mb-1">Firebase Sync</p>
          <p className="text-[11px] text-brand-muted dark:text-[#94A3B8] font-sans leading-tight">
            Realtime DB state sync &amp; client dashboard rendering
          </p>
          <div className="mt-2 text-[10px] text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-1.5 py-0.5 rounded inline-block font-mono border border-emerald-200 dark:border-emerald-800/40">
            SYNC: REALTIME
          </div>
        </div>
      </div>

      {/* Simulated Diagnostic Telemetry Display */}
      <div className="bg-white dark:bg-[#1E293B] rounded-lg border border-brand-border dark:border-[#334155] p-3">
        <div className="flex items-center justify-between text-[11px] mb-2 font-medium text-brand-navy dark:text-[#F8FAFC]">
          <span>DIAGNOSTIC TELEMETRY // PAKCOY SPECIMEN #04</span>
          <span className="text-brand-blue dark:text-[#3B82F6]">CONFIDENCE: 96.8%</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
          <div className="p-2 rounded bg-brand-bg-subtle dark:bg-[#111C30] border border-brand-border/60 dark:border-[#334155]">
            <span className="text-brand-muted dark:text-[#94A3B8] block text-[10px]">Leaf Canopy Index</span>
            <span className="font-bold text-brand-navy dark:text-[#F8FAFC] font-mono">88.4% (Optimal)</span>
          </div>
          <div className="p-2 rounded bg-brand-bg-subtle dark:bg-[#111C30] border border-brand-border/60 dark:border-[#334155]">
            <span className="text-brand-muted dark:text-[#94A3B8] block text-[10px]">Chlorosis Level</span>
            <span className="font-bold text-emerald-600 dark:text-emerald-400 font-mono">0.02 (Low / Safe)</span>
          </div>
          <div className="p-2 rounded bg-brand-bg-subtle dark:bg-[#111C30] border border-brand-border/60 dark:border-[#334155]">
            <span className="text-brand-muted dark:text-[#94A3B8] block text-[10px]">Nutrient Status</span>
            <span className="font-bold text-brand-navy dark:text-[#F8FAFC] font-mono">EC 1.6 mS/cm</span>
          </div>
          <div className="p-2 rounded bg-brand-bg-subtle dark:bg-[#111C30] border border-brand-border/60 dark:border-[#334155]">
            <span className="text-brand-muted dark:text-[#94A3B8] block text-[10px]">Disease Risk</span>
            <span className="font-bold text-emerald-600 dark:text-emerald-400 font-mono">Negative</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function VideoPipelineVisual() {
  return (
    <div className="w-full bg-brand-bg-subtle dark:bg-[#111C30] rounded-xl border border-brand-border dark:border-[#334155] p-4 sm:p-5 font-mono text-xs select-none">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-brand-border dark:border-[#334155] pb-3 mb-4">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-brand-blue dark:bg-[#3B82F6]" />
          <span className="font-semibold text-brand-navy dark:text-[#F8FAFC]">PIPELINE: MEDIA-AUTOMATION-RENDER</span>
        </div>
        <span className="text-[11px] text-brand-muted dark:text-[#94A3B8] px-2 py-0.5 rounded bg-brand-surface dark:bg-[#1E293B] border border-brand-border dark:border-[#334155]">
          FFMPEG + MOVIEPY
        </span>
      </div>

      {/* Media Processing Architecture */}
      <div className="space-y-3 mb-4">
        {/* Track 1: Audio Processing */}
        <div className="bg-white dark:bg-[#1E293B] p-3 rounded-lg border border-brand-border dark:border-[#334155]">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2 text-brand-navy dark:text-[#F8FAFC] font-bold text-[12px]">
              <Volume2 className="w-4 h-4 text-brand-blue dark:text-[#3B82F6]" />
              <span>Audio Noise Filter [afftdn]</span>
            </div>
            <span className="text-[10px] text-brand-blue dark:text-[#3B82F6] font-mono bg-brand-surface dark:bg-[#111C30] px-1.5 py-0.5 rounded border border-brand-blue/20 dark:border-[#3B82F6]/30">
              SPECTRAL DENOISE
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-[11px] font-sans">
            <div className="p-2 rounded bg-brand-bg-subtle dark:bg-[#111C30] border border-brand-border/50 dark:border-[#334155]">
              <span className="text-brand-muted dark:text-[#94A3B8] block font-mono text-[10px]">RAW INPUT AUDIO</span>
              <span className="text-brand-navy dark:text-[#F8FAFC] font-medium">Ambient noise &amp; hum present</span>
            </div>
            <div className="p-2 rounded bg-brand-surface/40 dark:bg-[#263449]/40 border border-brand-blue/30 dark:border-[#3B82F6]/40">
              <span className="text-brand-blue dark:text-[#3B82F6] block font-mono text-[10px]">FILTERED AFFTDN OUTPUT</span>
              <span className="text-brand-navy dark:text-[#F8FAFC] font-medium">Clean vocal band preserved</span>
            </div>
          </div>
        </div>

        {/* Track 2: Video Compositor */}
        <div className="bg-white dark:bg-[#1E293B] p-3 rounded-lg border border-brand-border dark:border-[#334155]">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2 text-brand-navy dark:text-[#F8FAFC] font-bold text-[12px]">
              <Video className="w-4 h-4 text-brand-blue dark:text-[#3B82F6]" />
              <span>Composition &amp; Framing [MoviePy]</span>
            </div>
            <span className="text-[10px] text-brand-navy dark:text-[#F8FAFC] font-mono bg-brand-surface dark:bg-[#111C30] px-1.5 py-0.5 rounded border border-brand-border dark:border-[#334155]">
              9:16 VERTICAL CANVAS
            </span>
          </div>
          <div className="flex items-center gap-2 text-[11px] text-brand-muted dark:text-[#94A3B8] font-sans overflow-x-auto pb-1">
            <span className="px-2 py-1 rounded bg-brand-bg-subtle dark:bg-[#111C30] border border-brand-border dark:border-[#334155] font-mono text-[10px] text-brand-text dark:text-[#F8FAFC] whitespace-nowrap">
              Center Crop Matrix
            </span>
            <ArrowRight className="w-3 h-3 text-brand-border dark:text-[#475569] flex-shrink-0" />
            <span className="px-2 py-1 rounded bg-brand-bg-subtle dark:bg-[#111C30] border border-brand-border dark:border-[#334155] font-mono text-[10px] text-brand-text dark:text-[#F8FAFC] whitespace-nowrap">
              Crossfade (0.35s)
            </span>
            <ArrowRight className="w-3 h-3 text-brand-border dark:text-[#475569] flex-shrink-0" />
            <span className="px-2 py-1 rounded bg-brand-bg-subtle dark:bg-[#111C30] border border-brand-border dark:border-[#334155] font-mono text-[10px] text-brand-text dark:text-[#F8FAFC] whitespace-nowrap">
              Final Render (1080x1920)
            </span>
          </div>
        </div>
      </div>

      {/* Execution status footer */}
      <div className="flex items-center justify-between text-[11px] text-brand-navy dark:text-[#F8FAFC] bg-white dark:bg-[#1E293B] p-2.5 rounded-lg border border-brand-border dark:border-[#334155]">
        <span className="text-brand-muted dark:text-[#94A3B8]">AUTOMATION FLOW:</span>
        <span className="font-semibold text-brand-blue dark:text-[#3B82F6] font-mono">REPEATABLE SCRIPT-DRIVEN WORKFLOW</span>
      </div>
    </div>
  );
}

export function RfidVisual() {
  return (
    <div className="w-full bg-brand-bg-subtle dark:bg-[#111C30] rounded-xl border border-brand-border dark:border-[#334155] p-4 sm:p-5 font-mono text-xs select-none">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-brand-border dark:border-[#334155] pb-3 mb-4">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-brand-blue dark:bg-[#3B82F6]" />
          <span className="font-semibold text-brand-navy dark:text-[#F8FAFC]">SYSTEM: RFID-ATTENDANCE-GATEWAY</span>
        </div>
        <span className="text-[11px] text-brand-muted dark:text-[#94A3B8] px-2 py-0.5 rounded bg-brand-surface dark:bg-[#1E293B] border border-brand-border dark:border-[#334155]">
          HARDWARE &rarr; SUPABASE
        </span>
      </div>

      {/* Hardware to Cloud Architecture */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
        {/* Card reader */}
        <div className="bg-white dark:bg-[#1E293B] p-3 rounded-lg border border-brand-border dark:border-[#334155] flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] text-brand-muted dark:text-[#94A3B8] uppercase">HARDWARE NODE</span>
            <Radio className="w-4 h-4 text-brand-blue dark:text-[#3B82F6]" />
          </div>
          <p className="font-bold text-brand-navy dark:text-[#F8FAFC] text-[13px] mb-1">RFID Transceiver</p>
          <p className="text-[11px] text-brand-muted dark:text-[#94A3B8] font-sans leading-tight">
            Contactless card UID scan &amp; cryptographic handshake
          </p>
          <div className="mt-2 text-[10px] text-brand-navy dark:text-[#F8FAFC] bg-brand-surface dark:bg-[#111C30] px-1.5 py-0.5 rounded inline-block font-mono border border-brand-border dark:border-[#334155]">
            TAG UID: E4:9A:21:7C
          </div>
        </div>

        {/* Controller */}
        <div className="bg-white dark:bg-[#1E293B] p-3 rounded-lg border border-brand-border dark:border-[#334155] flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] text-brand-muted dark:text-[#94A3B8] uppercase">EDGE CONTROLLER</span>
            <Cpu className="w-4 h-4 text-brand-blue dark:text-[#3B82F6]" />
          </div>
          <p className="font-bold text-brand-navy dark:text-[#F8FAFC] text-[13px] mb-1">Verification Logic</p>
          <p className="text-[11px] text-brand-muted dark:text-[#94A3B8] font-sans leading-tight">
            Debounce filter, payload serialization &amp; network client
          </p>
          <div className="mt-2 text-[10px] text-brand-blue dark:text-[#3B82F6] bg-brand-surface dark:bg-[#111C30] px-1.5 py-0.5 rounded inline-block font-mono border border-brand-blue/20 dark:border-[#3B82F6]/30">
            STATUS: AUTHORIZED
          </div>
        </div>

        {/* Supabase backend */}
        <div className="bg-white dark:bg-[#1E293B] p-3 rounded-lg border border-brand-border dark:border-[#334155] flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] text-brand-muted dark:text-[#94A3B8] uppercase">CLOUD DATABASE</span>
            <Database className="w-4 h-4 text-brand-blue dark:text-[#3B82F6]" />
          </div>
          <p className="font-bold text-brand-navy dark:text-[#F8FAFC] text-[13px] mb-1">Supabase DB</p>
          <p className="text-[11px] text-brand-muted dark:text-[#94A3B8] font-sans leading-tight">
            Relational attendance log, time-stamping &amp; API access
          </p>
          <div className="mt-2 text-[10px] text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-1.5 py-0.5 rounded inline-block font-mono border border-emerald-200 dark:border-emerald-800/40">
            LOG RECORD: 200 OK
          </div>
        </div>
      </div>

      {/* Record query preview */}
      <div className="bg-white dark:bg-[#1E293B] rounded-lg border border-brand-border dark:border-[#334155] p-3">
        <div className="flex items-center justify-between text-[11px] mb-1.5 font-medium text-brand-navy dark:text-[#F8FAFC]">
          <span>SUPABASE RECORD STREAM // TABLE: student_attendance</span>
          <span className="text-emerald-600 dark:text-emerald-400 font-mono">TRANSACTION COMMITTED</span>
        </div>
        <div className="text-[11px] text-brand-muted dark:text-[#94A3B8] bg-brand-bg-subtle dark:bg-[#0B1120] p-2 rounded border border-brand-border/60 dark:border-[#334155] font-mono overflow-x-auto">
          <code>{"{ \"student_id\": \"POLMAN-2024-082\", \"status\": \"PRESENT\", \"timestamp\": \"07:42:15+07\", \"device\": \"GATE-01\" }"}</code>
        </div>
      </div>
    </div>
  );
}

export function HeroArchitectureVisual() {
  return (
    <div className="w-full bg-white dark:bg-[#1E293B] rounded-2xl border border-brand-border dark:border-[#334155] p-5 sm:p-6 shadow-card dark:shadow-dark-card transition-all duration-300">
      {/* Top Bar with System Status */}
      <div className="flex items-center justify-between border-b border-brand-border dark:border-[#334155] pb-3.5 mb-5">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
          <span className="font-mono text-xs font-semibold text-brand-navy dark:text-[#F8FAFC] tracking-wide">
            SYSTEM TOPOLOGY // MULTI-TIER
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-[11px] font-mono text-brand-muted dark:text-[#94A3B8] bg-brand-surface dark:bg-[#111C30] px-2.5 py-1 rounded border border-brand-border dark:border-[#334155]">
          <Activity className="w-3.5 h-3.5 text-brand-blue dark:text-[#3B82F6]" />
          <span>REALTIME SYNCHRONIZED</span>
        </div>
      </div>

      {/* 4 Architecture Pillars Grid */}
      <div className="grid grid-cols-2 gap-3 mb-5">
        {/* Pillar 1: AI & Vision */}
        <div className="p-3.5 rounded-xl bg-brand-bg-subtle dark:bg-[#111C30] border border-brand-border dark:border-[#334155] hover:border-brand-blue/40 dark:hover:border-[#3B82F6]/50 transition-colors">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-mono text-brand-muted dark:text-[#94A3B8] uppercase">LAYER 01</span>
            <div className="w-6 h-6 rounded bg-brand-surface dark:bg-[#1E293B] flex items-center justify-center text-brand-blue dark:text-[#3B82F6]">
              <Camera className="w-3.5 h-3.5" />
            </div>
          </div>
          <h4 className="text-xs sm:text-sm font-bold text-brand-navy dark:text-[#F8FAFC] mb-1">AI &amp; Computer Vision</h4>
          <p className="text-[11px] text-brand-muted dark:text-[#94A3B8] leading-tight">
            Feature extraction, leaf health segmentation &amp; model inference.
          </p>
        </div>

        {/* Pillar 2: Embedded IoT */}
        <div className="p-3.5 rounded-xl bg-brand-bg-subtle dark:bg-[#111C30] border border-brand-border dark:border-[#334155] hover:border-brand-blue/40 dark:hover:border-[#3B82F6]/50 transition-colors">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-mono text-brand-muted dark:text-[#94A3B8] uppercase">LAYER 02</span>
            <div className="w-6 h-6 rounded bg-brand-surface dark:bg-[#1E293B] flex items-center justify-center text-brand-blue dark:text-[#3B82F6]">
              <Cpu className="w-3.5 h-3.5" />
            </div>
          </div>
          <h4 className="text-xs sm:text-sm font-bold text-brand-navy dark:text-[#F8FAFC] mb-1">IoT &amp; Hardware Edge</h4>
          <p className="text-[11px] text-brand-muted dark:text-[#94A3B8] leading-tight">
            C++ sensor logic, RFID telemetry, and hardware controllers.
          </p>
        </div>

        {/* Pillar 3: Cloud & Database */}
        <div className="p-3.5 rounded-xl bg-brand-bg-subtle dark:bg-[#111C30] border border-brand-border dark:border-[#334155] hover:border-brand-blue/40 dark:hover:border-[#3B82F6]/50 transition-colors">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-mono text-brand-muted dark:text-[#94A3B8] uppercase">LAYER 03</span>
            <div className="w-6 h-6 rounded bg-brand-surface dark:bg-[#1E293B] flex items-center justify-center text-brand-blue dark:text-[#3B82F6]">
              <Server className="w-3.5 h-3.5" />
            </div>
          </div>
          <h4 className="text-xs sm:text-sm font-bold text-brand-navy dark:text-[#F8FAFC] mb-1">Backend &amp; Cloud</h4>
          <p className="text-[11px] text-brand-muted dark:text-[#94A3B8] leading-tight">
            Supabase, Firebase, REST/GraphQL protocols &amp; data pipelines.
          </p>
        </div>

        {/* Pillar 4: Media & Automation */}
        <div className="p-3.5 rounded-xl bg-brand-bg-subtle dark:bg-[#111C30] border border-brand-border dark:border-[#334155] hover:border-brand-blue/40 dark:hover:border-[#3B82F6]/50 transition-colors">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-mono text-brand-muted dark:text-[#94A3B8] uppercase">LAYER 04</span>
            <div className="w-6 h-6 rounded bg-brand-surface dark:bg-[#1E293B] flex items-center justify-center text-brand-blue dark:text-[#3B82F6]">
              <Layers className="w-3.5 h-3.5" />
            </div>
          </div>
          <h4 className="text-xs sm:text-sm font-bold text-brand-navy dark:text-[#F8FAFC] mb-1">Automation Pipelines</h4>
          <p className="text-[11px] text-brand-muted dark:text-[#94A3B8] leading-tight">
            Script-driven FFmpeg audio filtering, MoviePy rendering &amp; workflows.
          </p>
        </div>
      </div>

      {/* Integration bus footer */}
      <div className="p-3 rounded-lg bg-brand-surface dark:bg-[#111C30] border border-brand-border/80 dark:border-[#334155] flex items-center justify-between text-xs font-mono">
        <div className="flex items-center gap-2">
          <FileCheck className="w-4 h-4 text-brand-blue dark:text-[#3B82F6]" />
          <span className="text-brand-navy dark:text-[#F8FAFC] font-medium">PROTOCOLS: REST / MQTT / SPI / REALTIME</span>
        </div>
        <span className="text-brand-blue dark:text-[#3B82F6] font-bold text-[11px]">END-TO-END VERIFIED</span>
      </div>
    </div>
  );
}
