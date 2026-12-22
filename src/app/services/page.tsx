"use client";

import { CheckCircle2, Code2, Eye, Layers, Sparkles, Sliders, Workflow } from "lucide-react";
import { useState } from "react";
import { BlurSplitText, MagneticPill, VantaFogBackdrop } from "@/components/motion/PremiumMotion";
import { SakthiPoseCanvas } from "@/components/shared/SakthiPoseCanvas";
import { SubpageWrapper } from "@/components/shared/SubpageWrapper";
import { PROCESS_STEPS } from "@/data/portfolio";
import { playMicroClick } from "@/lib/audio";

const SCOPE_MODULES = [
  {
    id: "research",
    label: "UX Research & Audit",
    days: 4,
    deliverable: "Heuristic teardown, interview synthesis & user flow map",
  },
  {
    id: "system",
    label: "Figma Design System",
    days: 7,
    deliverable: "25+ tokenized Auto Layout components + interactive prototype",
  },
  {
    id: "a11y",
    label: "WCAG 2.1 AA Sweep",
    days: 3,
    deliverable: "Contrast fixes, keyboard navigation states & Lighthouse 95+ check",
  },
  {
    id: "code",
    label: "Frontend Production UI",
    days: 6,
    deliverable: "HTML5, CSS3, React / Next.js / Framer or ASP.NET views",
  },
];

const TOKEN_ACCENTS = [
  { id: "sage", label: "Studio Sage", bg: "#CEE49F", ink: "#0F0F0F", ratio: "13.2:1 · AAA" },
  { id: "amber", label: "Solar Amber", bg: "#F59E0B", ink: "#111215", ratio: "9.4:1 · AAA" },
  { id: "sky", label: "Electric Sky", bg: "#38BDF8", ink: "#0B1117", ratio: "10.3:1 · AAA" },
  { id: "cobalt", label: "Deep Cobalt", bg: "#2563EB", ink: "#FFFFFF", ratio: "5.2:1 · AA" },
] as const;

const TOKEN_RADII = [
  { id: "sharp", label: "6px Sharp", px: "6px" },
  { id: "soft", label: "16px Soft", px: "16px" },
  { id: "pill", label: "99px Pill", px: "9999px" },
] as const;

const PILLARS = [
  {
    code: "01",
    title: "B2B SaaS UX & User Flows",
    summary:
      "Simplifying complex multi-role dashboards and operational forms into validated, error-resistant user journeys.",
    guarantees: [
      "User interviews & task-time benchmarking before pixels",
      "Mandatory-field clarity & zero dead-end empty states",
      "Clear edge-case states mapped directly for dev teams",
    ],
    badge: "Figma · Maze · Google Analytics",
    icon: Workflow,
  },
  {
    code: "02",
    title: "Tokenized Design Systems & WCAG AA",
    summary:
      "Reusable Figma component libraries engineered for contrast compliance, responsive states, and fast developer handoff.",
    guarantees: [
      "Auto-layout tokens mapped 1:1 with Tailwind / CSS vars",
      "Accessible contrast ratios & keyboard focus indicators",
      "Documented interaction specs eliminating guesswork",
    ],
    badge: "59+ Modules · A11y 97",
    icon: Layers,
  },
  {
    code: "03",
    title: "UI Engineering & Live Prototypes",
    summary:
      "Shipping production HTML5, CSS3, JavaScript, React, Next.js, and Framer sites without losing design fidelity.",
    guarantees: [
      "Responsive layout discipline across desktop & mobile",
      "Intentional 60fps micro-interactions & scroll choreography",
      "Production debugging & post-launch polish",
    ],
    badge: "Next.js · Framer · Three.js",
    icon: Code2,
  },
];

export default function ServicesPage() {
  const [selectedScopes, setSelectedScopes] = useState<string[]>(["research", "system", "code"]);
  const [hoveredRow, setHoveredRow] = useState(0);
  const [tokenAccentId, setTokenAccentId] = useState<(typeof TOKEN_ACCENTS)[number]["id"]>("sage");
  const [tokenRadiusId, setTokenRadiusId] = useState<(typeof TOKEN_RADII)[number]["id"]>("pill");

  const activeAccent = TOKEN_ACCENTS.find((a) => a.id === tokenAccentId) ?? TOKEN_ACCENTS[0];
  const activeRadius = TOKEN_RADII.find((r) => r.id === tokenRadiusId) ?? TOKEN_RADII[2];

  const toggleScope = (mod: (typeof SCOPE_MODULES)[number]) => {
    playMicroClick(680);
    setSelectedScopes((prev) =>
      prev.includes(mod.id)
        ? prev.length > 1
          ? prev.filter((x) => x !== mod.id)
          : prev
        : [...prev, mod.id]
    );
  };

  const activeMods = SCOPE_MODULES.filter((m) => selectedScopes.includes(m.id));
  const totalDays = activeMods.reduce((acc, m) => acc + m.days, 0);

  return (
    <SubpageWrapper>
      {({ onOpenAssistant, onOpenResume }) => (
        <section className="mx-auto max-w-7xl space-y-12 overflow-x-clip px-3.5 py-6 sm:space-y-16 sm:px-10 sm:py-8">
          {/* Interactive Dark Sprint Blueprint Builder Stage with Vanta Volumetric Fog */}
          <div className="relative grid w-full min-w-0 items-center gap-6 overflow-hidden rounded-[1.8rem] bg-[#111215] p-4 text-[#FFFAF3] shadow-2xl sm:gap-8 sm:rounded-[2.4rem] sm:p-10 lg:grid-cols-12">
            <VantaFogBackdrop
              highlightColor={0xcee49f}
              midtoneColor={0x1b2b25}
              lowlightColor={0x0c0e11}
              baseColor={0x111215}
              speed={0.9}
            />
            <div className="relative z-10 min-w-0 space-y-5 sm:space-y-6 lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#CEE49F] sm:tracking-[0.22em]">
                <Sliders className="h-3.5 w-3.5 shrink-0" />
                <span>INTERACTIVE SPRINT BLUEPRINT BUILDER</span>
              </div>

              <h1 className="text-3xl font-semibold leading-[0.95] tracking-[-0.04em] sm:text-6xl">
                <BlurSplitText as="span" text="Systems That" />{" "}
                <span className="font-serif font-normal italic text-[#CEE49F]">Ship Clean.</span>
              </h1>

              <p className="max-w-xl text-sm leading-relaxed text-white/75">
                Configure a custom UX &amp; frontend sprint below to see scope, timeline, and live studio deliverables—zero handoff guesswork.
              </p>

              {/* Toggleable Scope Pills */}
              <div className="grid gap-2.5 sm:grid-cols-2">
                {SCOPE_MODULES.map((m) => {
                  const on = selectedScopes.includes(m.id);
                  return (
                    <button
                      key={m.id}
                      onClick={() => toggleScope(m)}
                      className={`flex min-w-0 items-center justify-between gap-2 rounded-2xl border px-3.5 py-2.5 text-left transition sm:px-4 sm:py-3 ${
                        on
                          ? "border-[#CEE49F] bg-[#CEE49F] text-[#0F0F0F] shadow-md"
                          : "border-white/15 bg-white/5 text-white/80 hover:bg-white/10"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-bold sm:text-sm">{m.label}</div>
                        <div className={`font-mono text-[10px] ${on ? "text-[#0F0F0F]/75" : "text-white/50"}`}>
                          ~{m.days} workdays
                        </div>
                      </div>
                      <CheckCircle2 className={`h-4 w-4 shrink-0 ${on ? "opacity-100" : "opacity-30"}`} />
                    </button>
                  );
                })}
              </div>

              {/* Computed Blueprint Summary Readout */}
              <div className="rounded-2xl border border-white/15 bg-black/50 p-3.5 sm:p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] font-bold">
                  <span className="text-[#CEE49F]">
                    ESTIMATED SPRINT: {totalDays} DAYS · {activeMods.length} MODULES
                  </span>
                  <button
                    onClick={() => {
                      playMicroClick();
                      onOpenAssistant();
                    }}
                    className="underline decoration-[#CEE49F] decoration-2 underline-offset-4 hover:text-[#CEE49F]"
                  >
                    Book This Sprint ↗
                  </button>
                </div>
                <ul className="mt-2.5 space-y-1 text-xs text-white/75">
                  {activeMods.map((am) => (
                    <li key={am.id}>• {am.deliverable}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="relative z-10 min-w-0 space-y-3 rounded-2xl border border-white/10 bg-white/[0.04] p-3.5 backdrop-blur-sm sm:space-y-4 sm:rounded-3xl sm:p-5 lg:col-span-5">
              <SakthiPoseCanvas
                pose="desk"
                className="h-60 w-full sm:h-72"
                scale={1.16}
                cameraZ={4.3}
                cameraY={0.12}
                offsetY={-0.98}
              />

              {/* Live Design Token & WCAG Contrast Sandbox (Unique to Services) */}
              <div className="min-w-0 space-y-3 rounded-2xl border border-white/15 bg-black/55 p-3 sm:p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] font-bold uppercase tracking-wider text-white/70">
                  <span className="inline-flex min-w-0 items-center gap-1.5">
                    <Eye className="h-3.5 w-3.5 shrink-0 text-[#CEE49F]" />
                    <span className="truncate">LIVE TOKEN &amp; WCAG SANDBOX</span>
                  </span>
                  <span className="shrink-0 whitespace-nowrap rounded-full bg-white/10 px-2 py-0.5 text-[9.5px] text-[#CEE49F] sm:px-2.5 sm:text-[10px]">
                    {activeAccent.ratio}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-1.5 sm:flex sm:flex-wrap sm:items-center">
                  {TOKEN_ACCENTS.map((ac) => (
                    <button
                      key={ac.id}
                      type="button"
                      onClick={() => {
                        playMicroClick(660);
                        setTokenAccentId(ac.id);
                      }}
                      className={`inline-flex items-center justify-center gap-1.5 rounded-full border px-2.5 py-1.5 font-mono text-[10px] font-bold transition sm:py-1 ${
                        tokenAccentId === ac.id
                          ? "border-white bg-white/15 text-white"
                          : "border-white/10 text-white/60 hover:text-white"
                      }`}
                    >
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ background: ac.bg }}
                      />
                      <span>{ac.label.split(" ")[1]}</span>
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-3 gap-1.5 sm:flex sm:items-center">
                  {TOKEN_RADII.map((rad) => (
                    <button
                      key={rad.id}
                      type="button"
                      onClick={() => {
                        playMicroClick(620);
                        setTokenRadiusId(rad.id);
                      }}
                      className={`whitespace-nowrap rounded-full border px-1.5 py-1.5 text-center font-mono text-[9.5px] font-bold transition sm:px-2.5 sm:py-1 sm:text-[10px] ${
                        tokenRadiusId === rad.id
                          ? "border-[#CEE49F] bg-[#CEE49F]/15 text-[#CEE49F]"
                          : "border-white/10 text-white/55 hover:text-white"
                      }`}
                    >
                      {rad.label}
                    </button>
                  ))}
                </div>

                <div
                  style={{ borderRadius: activeRadius.px }}
                  className="flex items-center justify-between gap-2 border border-white/15 bg-white/5 px-3 py-2 sm:px-3.5 sm:py-2.5"
                >
                  <div className="min-w-0 truncate text-[10.5px] font-medium text-white/85 sm:text-[11px]">
                    <span className="sm:hidden">CTA Token Preview</span>
                    <span className="hidden sm:inline">Primary CTA Token Preview</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      playMicroClick(740);
                      onOpenAssistant();
                    }}
                    style={{
                      backgroundColor: activeAccent.bg,
                      color: activeAccent.ink,
                      borderRadius: activeRadius.px,
                    }}
                    className="shrink-0 whitespace-nowrap px-3 py-1.5 font-mono text-[10px] font-bold shadow transition hover:brightness-95 sm:px-3.5"
                  >
                    Ship Build ↗
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Guarantees Stripe Accordion */}
          <div className="overflow-hidden rounded-[2rem] border border-black/10 bg-white p-6 shadow-sm sm:p-10">
            <div className="font-mono text-xs font-bold uppercase tracking-[0.22em] text-[#8D8A84]">
              WHAT TEAMS CAN COUNT ON
            </div>
            <div className="mt-5 divide-y divide-black/10">
              {[
                { line: "Flows validated with real users before locking visual UI.", metric: "75% fewer errors" },
                { line: "Design tokens and specs structured so developers build faster.", metric: "-20% rework" },
                { line: "WCAG 2.1 AA contrast, keyboard states, and fast performance.", metric: "Lighthouse 97" },
                { line: "Direct accountability from whiteboarding through production code.", metric: "Zero handoff gap" },
              ].map((row, i) => (
                <div
                  key={row.line}
                  onMouseEnter={() => setHoveredRow(i)}
                  className={`flex flex-col items-start justify-between gap-2.5 px-3.5 py-4 transition sm:flex-row sm:items-center sm:gap-4 sm:px-4 sm:py-5 ${
                    hoveredRow === i ? "rounded-2xl bg-[#171717] text-[#FFFAF3]" : "text-[#171717]"
                  }`}
                >
                  <div className="flex items-start gap-3 sm:items-center sm:gap-4">
                    <span className={`mt-1 font-mono text-xs font-bold sm:mt-0 ${hoveredRow === i ? "text-[#CEE49F]" : "text-[#8D8A84]"}`}>
                      0{i + 1}
                    </span>
                    <span className="text-sm font-semibold leading-snug sm:text-xl">{row.line}</span>
                  </div>
                  <span
                    className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1 font-mono text-[10px] font-bold uppercase ${
                      hoveredRow === i ? "bg-[#CEE49F] text-[#0F0F0F]" : "bg-[#FAF8F4] text-[#8D8A84]"
                    }`}
                  >
                    {row.metric}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* 3 Spec Pillars + Workflow */}
          <div className="grid gap-6 lg:grid-cols-3">
            {PILLARS.map((p) => {
              const Icon = p.icon;
              return (
                <article
                  key={p.code}
                  data-reveal
                  className="flex flex-col justify-between rounded-3xl border border-black/10 bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                >
                  <div>
                    <div className="flex items-center justify-between font-mono text-[10px] font-bold uppercase text-[#8D8A84]">
                      <span>PILLAR {p.code}</span>
                      <Icon className="h-4 w-4 text-[#171717]" />
                    </div>
                    <h2 className="mt-3 text-2xl font-bold">{p.title}</h2>
                    <p className="mt-2 text-sm leading-relaxed text-[#171717]/75">{p.summary}</p>
                    <ul className="mt-5 space-y-2 border-t border-black/10 pt-4 text-xs text-[#171717]/85">
                      {p.guarantees.map((g) => (
                        <li key={g} className="flex items-start gap-2">
                          <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" />
                          <span>{g}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="mt-6 rounded-full bg-[#ECE6DC]/75 px-3 py-1.5 text-center font-mono text-[11px] font-bold">
                    {p.badge}
                  </div>
                </article>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-black/10 bg-[#FAF8F4] p-5 sm:p-7">
            <div className="space-y-1">
              <div className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#8D8A84]">
                4-STAGE PRODUCTION WORKFLOW
              </div>
              <div className="text-base font-bold leading-snug sm:text-lg">
                {PROCESS_STEPS.map((s) => `${s.step} ${s.title}`).join(" → ")}
              </div>
            </div>
            <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:gap-3">
              <MagneticPill className="w-full sm:w-auto">
                <button
                  onClick={() => {
                    playMicroClick();
                    onOpenAssistant();
                  }}
                  className="w-full whitespace-nowrap rounded-full bg-[#171717] px-2.5 py-2.5 text-center font-mono text-[10px] font-bold tracking-tight text-[#CEE49F] sm:w-auto sm:px-5 sm:text-xs sm:tracking-normal"
                >
                  Schedule Interview
                </button>
              </MagneticPill>
              <button
                onClick={() => {
                  playMicroClick();
                  onOpenResume();
                }}
                className="w-full whitespace-nowrap rounded-full border border-black/20 bg-white px-2.5 py-2.5 text-center font-mono text-[10px] font-bold tracking-tight sm:w-auto sm:px-5 sm:text-xs sm:tracking-normal"
              >
                Resume PDF
              </button>
            </div>
          </div>
        </section>
      )}
    </SubpageWrapper>
  );
}
