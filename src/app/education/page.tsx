"use client";

import { BookOpen, Calendar, GraduationCap, Link2, Sparkles } from "lucide-react";
import { useState } from "react";
import { CertificationArcShowcase } from "@/components/shared/CertificationArcShowcase";
import { SakthiPoseCanvas } from "@/components/shared/SakthiPoseCanvas";
import { SubpageWrapper } from "@/components/shared/SubpageWrapper";
import { EDUCATION, SKILL_GROUPS } from "@/data/portfolio";
import { playMicroClick } from "@/lib/audio";

const PROOF_CHAINS = [
  {
    id: "ux",
    label: "User Flows & IA",
    origin: "B.Sc. Human-Computer Interaction",
    cert: "Fortune Innovation Visual & UX Craft",
    outcome: "Flow Logistics: -75% Booking Errors across 20+ enterprise screens",
  },
  {
    id: "a11y",
    label: "WCAG 2.1 AA Craft",
    origin: "Web Technologies & Semantic DOM",
    cert: "Grid & Goal AI Product UX",
    outcome: "Lighthouse Accessibility score lifted 79 → 97 with 25+ tokens",
  },
  {
    id: "code",
    label: "Frontend Execution",
    origin: "B.Sc. DSA & DBMS Architecture",
    cert: "Direct ASP.NET & React/Next.js Handoff",
    outcome: "Namma Vazhi transit app shipped for 45,403 bus stops & 38 districts",
  },
] as const;

const TIMELINE_MILESTONES = [
  {
    year: "2021–2024",
    badge: "FOUNDATION DEGREE",
    title: "B.Sc. Computer Science — Gobi Arts & Science College",
    detail: "CGPA 7.35 / 10 · Built core engineering mastery across Data Structures, Web Engineering, Database Design & Human-Computer Interaction.",
    tags: ["C / JS / Web", "HCI Principles", "DBMS & Logic"],
  },
  {
    year: "2024–2025",
    badge: "CERT 02 · DESIGN CRAFT",
    title: "UI/UX & Graphic Design — Fortune Innovation",
    detail: "Mastered visual hierarchy, typographic rhythm, Figma Auto Layout prototyping & real-user usability testing loops.",
    tags: ["Figma Tokens", "Visual Grids", "Usability Testing"],
  },
  {
    year: "2026",
    badge: "CERT 01 · AI PRODUCT UX",
    title: "AI-Powered UI/UX Design & Product Thinking — Grid & Goal",
    detail: "Applied AI research clustering, prompt-assisted WCAG accessibility QA & rapid product strategy to enterprise SaaS.",
    tags: ["AI Research Ops", "Product Strategy", "A11y 97/100"],
  },
];

const COURSEWORK = [
  { name: "Human-Computer Interaction", note: "User mental models & usability heuristics" },
  { name: "Web Technologies & UI", note: "Semantic HTML5, CSS3 grid/flex & JavaScript" },
  { name: "Data Structures & Algorithms", note: "Clean component & state architecture" },
  { name: "Database Management Systems", note: "Structured CRUD & multi-role admin portals" },
];

export default function EducationPage() {
  const [milestoneIdx, setMilestoneIdx] = useState(2);
  const [showCoursework, setShowCoursework] = useState(false);
  const [skillFilter, setSkillFilter] = useState<string>("all");
  const [proofChainId, setProofChainId] = useState<(typeof PROOF_CHAINS)[number]["id"]>("ux");

  const activeMilestone = TIMELINE_MILESTONES[milestoneIdx] ?? TIMELINE_MILESTONES[2];
  const activeChain = PROOF_CHAINS.find((p) => p.id === proofChainId) ?? PROOF_CHAINS[0];
  const visibleSkillGroups =
    skillFilter === "all" ? SKILL_GROUPS : SKILL_GROUPS.filter((g) => g.id === skillFilter);

  return (
    <SubpageWrapper>
      {() => (
        <section className="mx-auto max-w-7xl space-y-12 px-4 py-6 sm:space-y-16 sm:px-10 sm:py-8">
          {/* Interactive Chronological Timeline Header (Unique to Education) */}
          <div className="grid items-start gap-6 border-b border-black/10 pb-10 sm:gap-8 sm:pb-12 lg:grid-cols-12">
            {/* Left: Sticky Interactive Compass & 3D Sakthi */}
            <div className="space-y-4 rounded-[1.8rem] border border-black/10 bg-[#FAF8F4] p-4 sm:rounded-[2rem] sm:p-6 lg:sticky lg:top-24 lg:col-span-5">
              <div className="flex items-center justify-between font-mono text-[10px] font-bold uppercase tracking-widest text-[#8D8A84]">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-[#171717]" />
                  <span>ACADEMIC MILESTONE</span>
                </span>
                <span className="rounded-full bg-[#CEE49F] px-2.5 py-0.5 text-[#0F0F0F]">
                  {activeMilestone.year}
                </span>
              </div>

              <SakthiPoseCanvas
                pose="educate"
                className="h-64 w-full sm:h-[390px]"
                scale={1.26}
                cameraZ={4.25}
                cameraY={0.08}
                offsetY={-1.06}
              />

              {/* Milestone Era Selector Dots */}
              <div className="grid grid-cols-3 gap-1.5 pt-2">
                {TIMELINE_MILESTONES.map((ms, idx) => (
                  <button
                    key={ms.year}
                    onClick={() => {
                      playMicroClick(640 + idx * 45);
                      setMilestoneIdx(idx);
                    }}
                    className={`rounded-full px-2.5 py-2 text-center font-mono text-[10px] font-bold transition ${
                      idx === milestoneIdx
                        ? "bg-[#171717] text-[#CEE49F] shadow"
                        : "border border-black/10 bg-white hover:bg-[#DDE4C3]"
                    }`}
                  >
                    {ms.year}
                  </button>
                ))}
              </div>
            </div>

            {/* Right: Headline + Interactive Milestone Cards + Expandable Degree Transcript */}
            <div className="space-y-8 lg:col-span-7">
              <div>
                <div className="inline-flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-[#8D8A84]">
                  <GraduationCap className="h-4 w-4" />
                  <span>2021 → 2026 · TIMELINE &amp; CREDENTIALS</span>
                </div>
                <h1 className="mt-2 text-4xl font-semibold leading-[0.94] tracking-[-0.04em] sm:text-7xl">
                  Education &amp;{" "}
                  <span className="font-serif font-normal italic">Credentials.</span>
                </h1>
              </div>

              {/* Active Milestone Spotlight Box */}
              <div className="rounded-3xl bg-[#171717] p-7 text-[#FFFAF3] shadow-xl">
                <div className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#CEE49F]">
                  {activeMilestone.badge} · {activeMilestone.year}
                </div>
                <h2 className="mt-2 text-2xl font-bold">{activeMilestone.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-white/80">
                  {activeMilestone.detail}
                </p>
                <div className="mt-4 grid grid-cols-2 gap-1.5 sm:flex sm:flex-wrap sm:gap-2">
                  {activeMilestone.tags.map((tg) => (
                    <span
                      key={tg}
                      className="rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-center font-mono text-[10px] font-bold text-[#CEE49F] last:odd:col-span-2 sm:py-1 sm:last:odd:col-span-1"
                    >
                      {tg}
                    </span>
                  ))}
                </div>
              </div>

              {/* Expandable B.Sc. Degree Card */}
              {EDUCATION.map((ed) => (
                <div
                  key={ed.institution}
                  className="rounded-3xl border border-black/10 bg-white p-6 shadow-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full bg-[#DDE4C3] px-3 py-1 font-mono text-[10px] font-bold uppercase text-[#0F0F0F]">
                      UNDERGRADUATE DEGREE · {ed.score}
                    </span>
                    <button
                      onClick={() => {
                        playMicroClick();
                        setShowCoursework((s) => !s);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full border border-black/15 bg-[#FAF8F4] px-3.5 py-1.5 font-mono text-[10px] font-bold hover:bg-[#171717] hover:text-[#CEE49F]"
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      <span>{showCoursework ? "Hide Coursework" : "Inspect Coursework"}</span>
                    </button>
                  </div>
                  <h3 className="mt-3 text-xl font-bold">{ed.degree}</h3>
                  <p className="text-sm text-[#171717]/75">
                    {ed.institution} · {ed.location} ({ed.period})
                  </p>

                  {showCoursework && (
                    <div className="mt-4 grid gap-2.5 border-t border-black/10 pt-4 sm:grid-cols-2">
                      {COURSEWORK.map((cw) => (
                        <div key={cw.name} className="rounded-2xl bg-[#FAF8F4] px-3.5 py-2.5 text-xs">
                          <div className="font-bold text-[#171717]">{cw.name}</div>
                          <div className="mt-0.5 text-[11px] text-[#171717]/70">{cw.note}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {/* Interactive Proof-to-Outcome Lineage Chain (Unique to Education) */}
              <div className="rounded-3xl border border-black/10 bg-[#FAF8F4] p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-widest text-[#8D8A84]">
                    <Link2 className="h-3.5 w-3.5 text-[#171717]" />
                    CREDENTIAL → PRODUCTION OUTCOME TRACE
                  </span>
                  <div className="grid w-full grid-cols-2 gap-1.5 sm:flex sm:w-auto sm:flex-wrap">
                    {PROOF_CHAINS.map((pc) => (
                      <button
                        key={pc.id}
                        type="button"
                        onClick={() => {
                          playMicroClick(660);
                          setProofChainId(pc.id);
                        }}
                        className={`rounded-full px-3 py-1.5 text-center font-mono text-[10px] font-bold transition last:odd:col-span-2 sm:py-1 sm:last:odd:col-span-1 ${
                          proofChainId === pc.id
                            ? "bg-[#171717] text-[#CEE49F]"
                            : "border border-black/10 bg-white hover:bg-[#DDE4C3]"
                        }`}
                      >
                        {pc.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  <div className="rounded-2xl border border-black/10 bg-white p-3.5">
                    <div className="font-mono text-[9px] font-bold uppercase text-[#8D8A84]">01 DEGREE ORIGIN</div>
                    <div className="mt-1 text-xs font-bold text-[#171717]">{activeChain.origin}</div>
                  </div>
                  <div className="rounded-2xl border border-black/10 bg-white p-3.5">
                    <div className="font-mono text-[9px] font-bold uppercase text-[#8D8A84]">02 CERTIFICATION</div>
                    <div className="mt-1 text-xs font-bold text-[#171717]">{activeChain.cert}</div>
                  </div>
                  <div className="rounded-2xl bg-[#171717] p-3.5 text-[#CEE49F]">
                    <div className="font-mono text-[9px] font-bold uppercase opacity-70">03 SHIPPED IMPACT</div>
                    <div className="mt-1 text-xs font-bold">{activeChain.outcome}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Flagship Full-Width Inclined Half-Circle Certification Showcase */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <div className="font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-[#8D8A84]">
                  CREDENTIALS VAULT · INCLINED SEMI-CIRCULAR ARCH
                </div>
                <h2 className="mt-1 text-3xl font-semibold tracking-[-0.03em] sm:text-5xl">
                  Verified{" "}
                  <span className="font-serif font-normal italic">Certifications.</span>
                </h2>
              </div>
              <p className="max-w-sm text-xs leading-relaxed text-[#171717]/70">
                Hover and scroll your mouse wheel on the dial (or drag) to cycle through credentials and inspect certificate previews.
              </p>
            </div>
            <CertificationArcShowcase variant="full" />
          </div>

          {/* Interactive Skill Filter Matrix */}
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-[#8D8A84]">
                INTERACTIVE SKILL MATRIX
              </div>
              <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap">
                {[
                  { id: "all", label: "All Skills" },
                  { id: "design-ux", label: "Design & UX" },
                  { id: "frontend-handoff", label: "Frontend Code" },
                  { id: "tools-ai", label: "Tools & AI" },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => {
                      playMicroClick();
                      setSkillFilter(tab.id);
                    }}
                    className={`rounded-full px-3.5 py-2 text-center font-mono text-[11px] font-bold transition sm:px-4 sm:py-1.5 sm:text-xs ${
                      skillFilter === tab.id
                        ? "bg-[#171717] text-[#CEE49F]"
                        : "border border-black/15 bg-white hover:bg-[#DDE4C3]"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className={`grid gap-6 ${visibleSkillGroups.length === 1 ? "sm:grid-cols-1" : "sm:grid-cols-3"}`}>
              {visibleSkillGroups.map((grp) => (
                <div key={grp.id} className="rounded-3xl border border-black/10 bg-white p-6 shadow-sm">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-bold">{grp.title}</h3>
                    <Sparkles className="h-4 w-4 text-[#171717]/60" />
                  </div>
                  <p className="mt-1 text-xs text-[#171717]/65">{grp.subtitle}</p>
                  <ul className="mt-4 space-y-3 text-xs">
                    {grp.items.map((it) => (
                      <li key={it.name} className="rounded-xl bg-[#FAF8F4] px-3.5 py-2.5">
                        <div className="flex items-center justify-between font-semibold">
                          <span>{it.name}</span>
                          <span className="rounded-full bg-[#CEE49F] px-2 py-0.5 font-mono text-[9px] font-bold text-[#0F0F0F]">
                            {it.level}
                          </span>
                        </div>
                        <div className="mt-1 font-mono text-[10px] text-[#8D8A84]">{it.proof}</div>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </SubpageWrapper>
  );
}
