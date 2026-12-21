"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  Command,
  Compass,
  ExternalLink,
  FileText,
  Layers,
  MessageSquare,
  Search,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";
import { PROFILE, PROJECTS, ProjectCaseStudy } from "@/data/portfolio";
import { playMicroClick } from "@/lib/audio";

const SECTIONS = [
  { id: "hero", label: "Hero & UI Craft Island", href: "#hero" },
  { id: "why-custom", label: "HR Impact & Outcomes", href: "#why-custom" },
  { id: "work", label: "Selected Work (Orbital & Grid)", href: "#work" },
  { id: "experience", label: "Production Experience (Aurora)", href: "#experience" },
  { id: "skills-rock", label: "Skills & Connections", href: "#skills-rock" },
  { id: "craft", label: "Craft & Process Notepad", href: "#craft" },
  { id: "contact", label: "Contact & Footer", href: "#contact" },
];

export function CommandPalette({
  open,
  onClose,
  onSelectProject,
  onOpenResume,
  onOpenAssistant,
}: {
  open: boolean;
  onClose: () => void;
  onSelectProject: (p: ProjectCaseStudy) => void;
  onOpenResume: () => void;
  onOpenAssistant: () => void;
}) {
  const [query, setQuery] = useState("");

  const q = query.trim().toLowerCase();

  const filteredSections = useMemo(
    () => SECTIONS.filter((s) => s.label.toLowerCase().includes(q)),
    [q]
  );

  const filteredProjects = useMemo(
    () =>
      PROJECTS.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q))
      ).slice(0, 6),
    [q]
  );

  const filteredLinks = useMemo(
    () =>
      PROFILE.connections.filter(
        (c) =>
          c.label.toLowerCase().includes(q) ||
          c.handle.toLowerCase().includes(q)
      ),
    [q]
  );

  return (
    <AnimatePresence onExitComplete={() => setQuery("")}>
      {open && (
        <motion.div
          data-lenis-prevent
          onWheel={(e) => e.stopPropagation()}
          onTouchMove={(e) => e.stopPropagation()}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-start justify-center bg-black/70 px-4 pt-16 sm:pt-24 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            data-lenis-prevent
            onWheel={(e) => e.stopPropagation()}
            onTouchMove={(e) => e.stopPropagation()}
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ duration: 0.16 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl overflow-hidden rounded-3xl border border-white/15 bg-[#0F0F12] text-white shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3.5">
              <Search className="h-4 w-4 text-white/45" />
              <input
                id="command-palette-search"
                name="command-palette-search"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Jump to section, case study, resume, or connection..."
                className="w-full bg-transparent text-sm text-white placeholder:text-white/40 focus:outline-none"
              />
              <button
                onClick={onClose}
                className="rounded-full border border-white/15 px-2.5 py-1 font-mono text-[10px] text-white/55 hover:text-white"
              >
                ESC
              </button>
            </div>

            <div
              data-lenis-prevent
              onWheel={(e) => e.stopPropagation()}
              onTouchMove={(e) => e.stopPropagation()}
              className="max-h-[65vh] space-y-5 overflow-y-auto overscroll-contain p-4"
            >
              <div>
                <div className="mb-2 px-2 font-mono text-[10px] font-bold uppercase tracking-widest text-white/45">
                  HR &amp; Hiring Manager Fast Actions
                </div>
                <div className="grid gap-1.5 sm:grid-cols-2">
                  <button
                    onClick={() => {
                      playMicroClick(760);
                      onClose();
                      onOpenResume();
                    }}
                    className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5 text-left transition hover:border-[#CEE49F]/50 hover:bg-[#CEE49F]/10"
                  >
                    <div className="flex items-center gap-2.5">
                      <FileText className="h-4 w-4 text-[#CEE49F]" />
                      <span className="text-xs font-medium">View &amp; Download Resume PDF</span>
                    </div>
                    <span className="font-mono text-[10px] text-white/45">PDF</span>
                  </button>
                  <button
                    onClick={() => {
                      playMicroClick(760);
                      onClose();
                      onOpenAssistant();
                    }}
                    className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5 text-left transition hover:border-[#CEE49F]/50 hover:bg-[#CEE49F]/10"
                  >
                    <div className="flex items-center gap-2.5">
                      <MessageSquare className="h-4 w-4 text-[#CEE49F]" />
                      <span className="text-xs font-medium">Ask AI Recruiter Assistant / Hire</span>
                    </div>
                    <span className="font-mono text-[10px] text-white/45">CHAT</span>
                  </button>
                </div>
              </div>

              {filteredSections.length > 0 && (
                <div>
                  <div className="mb-2 px-2 font-mono text-[10px] font-bold uppercase tracking-widest text-white/45">
                    Jump To Section
                  </div>
                  <div className="grid gap-1 sm:grid-cols-2">
                    {filteredSections.map((sec) => (
                      <a
                        key={sec.id}
                        href={sec.href}
                        onClick={() => {
                          playMicroClick();
                          onClose();
                        }}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs text-white/85 transition hover:bg-white/5 hover:text-[#CEE49F]"
                      >
                        <Compass className="h-3.5 w-3.5 text-[#CEE49F]" />
                        <span>{sec.label}</span>
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {filteredProjects.length > 0 && (
                <div>
                  <div className="mb-2 px-2 font-mono text-[10px] font-bold uppercase tracking-widest text-white/45">
                    UI/UX Case Studies
                  </div>
                  <div className="space-y-1">
                    {filteredProjects.map((p) => (
                      <button
                        key={p.id}
                        onClick={() => {
                          playMicroClick();
                          onClose();
                          onSelectProject(p);
                        }}
                        className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-white/85 transition hover:bg-white/5"
                      >
                        <div className="flex items-center gap-3">
                          <Layers className="h-3.5 w-3.5 text-white/50" />
                          <div>
                            <div className="text-xs font-medium">{p.title}</div>
                            <div className="text-[11px] text-white/50">
                              {p.headlineMetric} · {p.category}
                            </div>
                          </div>
                        </div>
                        <span className="font-mono text-[10px] text-[#CEE49F]">OPEN</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {filteredLinks.length > 0 && (
                <div>
                  <div className="mb-2 px-2 font-mono text-[10px] font-bold uppercase tracking-widest text-white/45">
                    Connected Profiles &amp; Live Apps
                  </div>
                  <div className="grid gap-1 sm:grid-cols-2">
                    {filteredLinks.map((c) => (
                      <a
                        key={c.id}
                        href={c.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between rounded-xl px-3 py-2 text-xs text-white/80 transition hover:bg-white/5 hover:text-white"
                      >
                        <span>
                          {c.label}{" "}
                          <span className="font-mono text-[10px] text-white/45">
                            {c.handle}
                          </span>
                        </span>
                        <ExternalLink className="h-3 w-3 opacity-50" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between border-t border-white/10 bg-black/30 px-4 py-2 font-mono text-[10px] text-white/45">
              <span className="flex items-center gap-1.5">
                <Command className="h-3 w-3" /> Cmd+K / Ctrl+K
              </span>
              <button onClick={onClose} className="inline-flex items-center gap-1 hover:text-white">
                <X className="h-3 w-3" /> Close
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
