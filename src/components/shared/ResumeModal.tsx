"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, Copy, Download, ExternalLink, FileText, X } from "lucide-react";
import { useState } from "react";
import { PROFILE } from "@/data/portfolio";
import { playMicroClick } from "@/lib/audio";

export function ResumeModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [copied, setCopied] = useState<string | null>(null);

  const copyText = (label: string, val: string) => {
    navigator.clipboard?.writeText(val);
    playMicroClick(760);
    setCopied(label);
    setTimeout(() => setCopied(null), 1500);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          data-lenis-prevent
          onWheel={(e) => e.stopPropagation()}
          onTouchMove={(e) => e.stopPropagation()}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[95] flex items-center justify-center bg-black/80 p-3 sm:p-6 backdrop-blur-md"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.22 }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-[88vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-white/15 bg-[#0E0E10] text-white shadow-2xl"
          >
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-6 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#CEE49F]/15 text-[#CEE49F]">
                  <FileText className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold tracking-tight sm:text-base">
                    {PROFILE.name} — Verified Resume (PDF)
                  </h3>
                  <p className="font-mono text-[11px] text-white/55">
                    {PROFILE.title} · {PROFILE.location}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => copyText("email", PROFILE.email)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 font-mono text-[11px] text-white/80 transition hover:bg-white/15"
                >
                  {copied === "email" ? (
                    <Check className="h-3 w-3 text-[#CEE49F]" />
                  ) : (
                    <Copy className="h-3 w-3" />
                  )}
                  <span>{PROFILE.email}</span>
                </button>
                <a
                  href={PROFILE.resumePath}
                  download={PROFILE.resumeFileName}
                  onClick={() => playMicroClick(820)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#CEE49F] px-4 py-1.5 font-mono text-xs font-bold text-[#0B0B0B] transition hover:brightness-105"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download PDF</span>
                </a>
                <a
                  href={PROFILE.resumePath}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 font-mono text-xs text-white/80 transition hover:bg-white/15"
                >
                  <span>New Tab</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
                <button
                  onClick={onClose}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/75 transition hover:bg-white/15"
                  aria-label="Close resume modal"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Embedded PDF Preview */}
            <div className="relative flex-1 bg-[#18181B]">
              <iframe
                src={`${PROFILE.resumePath}#view=FitH`}
                title="Sri Sakthi Kumar M Resume PDF"
                className="h-full w-full border-0"
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
