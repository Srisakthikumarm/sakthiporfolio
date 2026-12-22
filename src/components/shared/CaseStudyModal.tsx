"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  Copy,
  ExternalLink,
  Layers,
  Sparkles,
  X,
  ArrowUpRight,
} from "lucide-react";
import { useState } from "react";
import { ProjectCaseStudy } from "@/data/portfolio";
import { playMicroClick } from "@/lib/audio";

export function CaseStudyModal({
  project,
  onClose,
}: {
  project: ProjectCaseStudy | null;
  onClose: () => void;
}) {
  const [copiedHex, setCopiedHex] = useState<string | null>(null);

  const handleCopyHex = (hex: string) => {
    navigator.clipboard?.writeText(hex);
    playMicroClick(780);
    setCopiedHex(hex);
    setTimeout(() => setCopiedHex(null), 1400);
  };

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          data-lenis-prevent
          onWheel={(e) => e.stopPropagation()}
          onTouchMove={(e) => e.stopPropagation()}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/75 p-3 sm:p-6 backdrop-blur-md"
          onClick={onClose}
        >
          <motion.div
            data-lenis-prevent
            onWheel={(e) => e.stopPropagation()}
            onTouchMove={(e) => e.stopPropagation()}
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
          className="relative flex max-h-[92dvh] w-full max-w-4xl flex-col overflow-y-auto overscroll-contain rounded-2xl border border-white/15 bg-[#0E0E10] text-[#FFFAF3] shadow-2xl sm:max-h-[90vh] sm:rounded-3xl"
          >
            {/* Top Sticky Header */}
            <div className="sticky top-0 z-20 flex items-center justify-between gap-2 border-b border-white/10 bg-[#0E0E10]/95 px-4 py-3 sm:px-6 sm:py-4 md:bg-[#0E0E10]/90 md:backdrop-blur-xl">
              <div className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1 sm:flex-nowrap sm:gap-3">
                <span className="shrink-0 whitespace-nowrap rounded-full bg-[#CEE49F] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#0B0B0B] sm:text-[11px]">
                  CASE STUDY {project.code}
                </span>
                <span className="font-mono text-[9.5px] uppercase tracking-wider text-white/60 sm:truncate sm:text-xs">
                  {project.category} · {project.year}
                </span>
              </div>
              <button
                onClick={() => {
                  playMicroClick();
                  onClose();
                }}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/80 transition hover:bg-white/15 hover:text-white"
                aria-label="Close case study"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Hero Preview */}
            <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-white/10 bg-black">
              <img
                src={project.image}
                alt={project.title}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0E0E10] via-transparent to-transparent" />
              <div className="absolute bottom-3 left-4 right-4 flex flex-wrap items-end justify-between gap-2 sm:bottom-5 sm:left-6 sm:right-6 sm:gap-4">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-widest text-[#CEE49F] sm:text-xs">
                    {project.role}
                  </p>
                  <h2 className="mt-1 text-xl font-bold tracking-tight text-white sm:text-4xl">
                    {project.title}
                  </h2>
                </div>
                <div className="flex flex-wrap gap-2">
                  <span className="rounded-full border border-[#CEE49F]/40 bg-[#CEE49F]/15 px-3.5 py-1.5 font-mono text-xs font-bold text-[#CEE49F]">
                    {project.headlineMetric}
                  </span>
                  <span className="rounded-full border border-white/15 bg-black/60 px-3.5 py-1.5 font-mono text-xs text-white/85 backdrop-blur">
                    {project.secondaryMetric}
                  </span>
                </div>
              </div>
            </div>

            {/* Body */}
            <div className="space-y-8 p-6 sm:p-8">
              <p className="text-base leading-relaxed text-white/85 sm:text-lg">
                {project.summary}
              </p>

              {/* Problem -> Research -> Solution */}
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                  <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-rose-300">
                    01 · Problem
                  </span>
                  <p className="mt-2.5 text-sm leading-relaxed text-white/75">
                    {project.problem}
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                  <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-sky-300">
                    02 · Research
                  </span>
                  <p className="mt-2.5 text-sm leading-relaxed text-white/75">
                    {project.research}
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                  <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#CEE49F]">
                    03 · Solution
                  </span>
                  <p className="mt-2.5 text-sm leading-relaxed text-white/75">
                    {project.solution}
                  </p>
                </div>
              </div>

              {/* Outcomes & Design Tokens */}
              <div className="grid gap-6 md:grid-cols-2">
                <div className="rounded-2xl border border-[#CEE49F]/20 bg-[#CEE49F]/[0.05] p-5">
                  <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-widest text-[#CEE49F]">
                    <Sparkles className="h-3.5 w-3.5" />
                    Measurable HR & Product Impact
                  </div>
                  <ul className="mt-3 space-y-2.5">
                    {project.impact.map((item, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-sm text-white/85">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#CEE49F]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                  <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-widest text-white/75">
                    <Layers className="h-3.5 w-3.5" />
                    Design System Tokens (Click to Copy)
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2.5">
                    {project.designTokens.palette.map((c) => (
                      <button
                        key={c.hex}
                        onClick={() => handleCopyHex(c.hex)}
                        className="flex items-center justify-between rounded-xl border border-white/10 bg-black/40 p-2 text-left transition hover:border-white/30"
                      >
                        <div className="flex items-center gap-2.5">
                          <span
                            className="h-6 w-6 rounded-lg border border-white/20"
                            style={{ backgroundColor: c.hex }}
                          />
                          <div>
                            <div className="text-xs font-medium text-white">{c.name}</div>
                            <div className="font-mono text-[10px] text-white/50">{c.hex}</div>
                          </div>
                        </div>
                        {copiedHex === c.hex ? (
                          <Check className="h-3.5 w-3.5 text-[#CEE49F]" />
                        ) : (
                          <Copy className="h-3 w-3 text-white/35" />
                        )}
                      </button>
                    ))}
                  </div>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3 font-mono text-[11px] text-white/60">
                    <span>Type: {project.designTokens.typography}</span>
                    <span>A11y: {project.designTokens.accessibility}</span>
                  </div>
                </div>
              </div>

              {/* External Connections */}
              <div className="flex flex-col gap-4 border-t border-white/10 pt-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="grid grid-cols-2 gap-1.5 sm:flex sm:flex-wrap sm:gap-2">
                  {project.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-center font-mono text-[10px] text-white/70 last:odd:col-span-2 sm:py-1 sm:text-[11px] sm:last:odd:col-span-1"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                <div className="grid grid-cols-1 gap-2 sm:flex sm:flex-wrap sm:gap-2.5">
                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-[#CEE49F] px-4 py-2 font-mono text-xs font-bold text-[#0B0B0B] transition hover:brightness-105"
                    >
                      <span>Live Website</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                  {project.behanceUrl && (
                    <a
                      href={project.behanceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-2 font-mono text-xs font-bold text-white transition hover:bg-white/15"
                    >
                      <span>Behance Study</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                  {project.mediumUrl && (
                    <a
                      href={project.mediumUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-2 font-mono text-xs font-bold text-white transition hover:bg-white/15"
                    >
                      <span>Medium Article</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
