"use client";

import { ArrowLeft, ArrowRight, ArrowUpRight, Shuffle, Sparkles } from "lucide-react";
import { useState } from "react";
import { MagneticPill, SpotlightCard } from "@/components/motion/PremiumMotion";
import { SakthiPoseCanvas } from "@/components/shared/SakthiPoseCanvas";
import { SubpageWrapper } from "@/components/shared/SubpageWrapper";
import { PROJECTS } from "@/data/portfolio";
import { playMicroClick } from "@/lib/audio";
import { AvatarPose } from "@/lib/three/SakthiAvatarGLB";

const CATEGORIES = [
  "All",
  "Enterprise & SaaS",
  "Product & Mobile UX",
  "Framer & Web",
  "Research & Teardown",
  "Branding & Visual",
];

const WORK_ANIMATIONS: { id: AvatarPose; label: string; note: string }[] = [
  { id: "swing", label: "Swing", note: "Upbeat Mixamo Swinging clip" },
  { id: "hero_sit", label: "Sit WORK", note: "Relaxed perch atop WORK" },
  { id: "flair", label: "Flair", note: "Dynamic floorwork flair" },
  { id: "salute", label: "Salute", note: "Clean craft salute" },
];

export default function WorkPage() {
  const [category, setCategory] = useState("All");
  const [activeIndex, setActiveIndex] = useState(0);
  const [workPose, setWorkPose] = useState<AvatarPose>("swing");

  const visible =
    category === "All"
      ? PROJECTS
      : PROJECTS.filter((p) => p.category === category);

  const safeIdx = Math.min(activeIndex, Math.max(visible.length - 1, 0));
  const spotlight = visible[safeIdx] ?? visible[0];
  const stackCards = visible.slice(0, Math.min(4, visible.length));

  const shuffleMix = () => {
    playMicroClick(720);
    if (visible.length <= 1) return;
    setActiveIndex((prev) => (prev + Math.max(1, Math.floor(Math.random() * (visible.length - 1)))) % visible.length);
  };

  return (
    <SubpageWrapper>
      {({ onSelectProject }) => (
        <section className="mx-auto max-w-7xl space-y-12 px-4 pt-3 pb-14 sm:px-10 sm:pt-4">
          {/* Reference-Matched Creative Interactive Work Stage ("WORK" perched + fanned card stacks + left metadata + Mix) */}
          {spotlight && (
            <div className="relative overflow-hidden rounded-[1.8rem] border border-black/10 bg-[#FAF8F4] p-4 shadow-sm sm:rounded-[2.2rem] sm:p-10">
              {/* Top-left fanned card stack */}
              <div className="flex flex-wrap items-center justify-between gap-4 pb-6">
                <div className="relative h-20 w-36">
                  {stackCards.map((p, idx) => (
                    <button
                      key={p.id}
                      onClick={() => {
                        playMicroClick(620);
                        setActiveIndex(idx);
                      }}
                      style={{
                        transform: `rotate(${(idx - 1.5) * 6}deg) translate(${idx * 8}px, ${idx * -2}px)`,
                        zIndex: idx === safeIdx ? 20 : 10 - idx,
                      }}
                      className={`absolute inset-0 overflow-hidden rounded-lg border shadow-md transition hover:scale-105 ${
                        idx === safeIdx ? "border-[#171717] ring-2 ring-[#CEE49F]" : "border-black/15"
                      }`}
                      title={p.title}
                    >
                      <img src={p.image} alt={p.title} className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>

                {/* Animation switcher menu inside Work stage */}
                <div className="flex w-full flex-col gap-2 rounded-2xl border border-black/15 bg-white/95 p-2.5 sm:w-auto sm:flex-row sm:items-center sm:gap-1.5 sm:rounded-full sm:px-3 sm:py-1.5 md:bg-white/90 md:backdrop-blur">
                  <span className="inline-flex items-center gap-1 px-1 font-mono text-[9px] font-bold uppercase tracking-widest text-[#8D8A84]">
                    <Sparkles className="h-3 w-3 text-[#171717]" /> SAKTHI POSE:
                  </span>
                  <div className="grid grid-cols-4 gap-1 sm:flex sm:items-center sm:gap-1">
                    {WORK_ANIMATIONS.map((anim) => (
                      <button
                        key={anim.id}
                        onClick={() => {
                          playMicroClick(680);
                          setWorkPose(anim.id);
                        }}
                        className={`truncate rounded-full px-1.5 py-1.5 text-center font-mono text-[9px] font-bold transition sm:px-2.5 sm:py-1 sm:text-[10px] ${
                          workPose === anim.id
                            ? "bg-[#171717] text-[#CEE49F]"
                            : "text-[#171717]/75 hover:bg-[#DDE4C3]"
                        }`}
                        title={anim.note}
                      >
                        {anim.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* 12-Col Creative Composition: Left Meta | Center Preview | Right WORK + Big 3D Model */}
              <div className="grid items-center gap-8 lg:grid-cols-12">
                {/* Left Studio Metadata (Role, Client, Services, Year) */}
                <div className="order-3 space-y-3 font-sans text-xs lg:order-1 lg:col-span-3">
                  <div>
                    <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#8D8A84]">
                      Role
                    </div>
                    <div className="mt-0.5 text-sm font-semibold">{spotlight.role}</div>
                  </div>
                  <div>
                    <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#8D8A84]">
                      Scope / Client
                    </div>
                    <div className="mt-0.5 text-sm font-semibold">{spotlight.subtitle}</div>
                  </div>
                  <div>
                    <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#8D8A84]">
                      Services
                    </div>
                    <div className="mt-0.5 text-sm font-semibold">{spotlight.category}</div>
                  </div>
                  <div>
                    <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#8D8A84]">
                      Year &amp; Impact
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold">{spotlight.year}</span>
                      <span className="rounded-full bg-[#CEE49F] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#0F0F0F]">
                        {spotlight.headlineMetric}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Center Spotlight Preview Image + Underlined View Project */}
                <div className="order-2 space-y-3 lg:order-2 lg:col-span-5 lg:space-y-4">
                  <div
                    onClick={() => {
                      playMicroClick();
                      onSelectProject(spotlight);
                    }}
                    className="group relative aspect-[16/10] w-full cursor-pointer overflow-hidden rounded-2xl border border-black/15 bg-black shadow-2xl"
                  >
                    <img
                      src={spotlight.image}
                      alt={spotlight.title}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                    />
                  </div>

                  <div className="flex flex-wrap items-baseline justify-between gap-4">
                    <h2 className="text-2xl font-semibold uppercase tracking-tight sm:text-3xl">
                      {spotlight.title.split("—")[0].trim()}
                    </h2>
                    <button
                      onClick={() => {
                        playMicroClick();
                        onSelectProject(spotlight);
                      }}
                      className="inline-flex items-center gap-1 border-b border-[#171717] pb-0.5 font-mono text-xs font-bold transition hover:opacity-70"
                    >
                      <span>View project</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <p className="text-xs leading-relaxed text-[#171717]/80 sm:text-sm">
                    {spotlight.summary}
                  </p>
                </div>

                {/* Right Creative Column: Giant WORK display typography + Unclipped 3D Sakthi (shown FIRST on mobile!) */}
                <div className="order-1 relative flex flex-col items-center justify-center lg:order-3 lg:col-span-4">
                  <div className="pointer-events-none select-none text-center text-[42px] font-black leading-none tracking-tighter text-[#171717]/85 sm:text-[92px]">
                    WORK
                  </div>
                  <div className="mt-1 w-full sm:-mt-6">
                    <SakthiPoseCanvas
                      pose={workPose}
                      className="h-56 w-full sm:h-[410px]"
                      scale={workPose === "swing" ? 1.06 : 1.24}
                      cameraZ={workPose === "swing" ? 4.8 : 4.25}
                      cameraY={workPose === "swing" ? 0.22 : 0.08}
                      offsetY={-1.04}
                    />
                  </div>
                </div>
              </div>

              {/* Bottom Creative SELECTED + Mix + Stepper + Mini Deck Fan */}
              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-black/10 pt-5">
                <div className="font-sans text-2xl font-semibold uppercase tracking-tight sm:text-5xl">
                  SELECTED{" "}
                  <span className="font-mono text-xs font-bold text-[#8D8A84]">
                    ({spotlight.code} / {String(visible.length).padStart(2, "0")})
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <MagneticPill>
                    <button
                      onClick={shuffleMix}
                      className="inline-flex items-center gap-1.5 rounded-full border border-black/15 bg-[#DDE4C3] px-4 py-2 font-mono text-xs font-bold text-[#0F0F0F] transition hover:brightness-95"
                    >
                      <Shuffle className="h-3.5 w-3.5" />
                      <span>Mix</span>
                    </button>
                  </MagneticPill>
                  <button
                    onClick={() => {
                      playMicroClick(560);
                      setActiveIndex((i) => (i - 1 + visible.length) % visible.length);
                    }}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-black/20 bg-white transition hover:bg-[#171717] hover:text-white"
                    aria-label="Previous project"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => {
                      playMicroClick(680);
                      setActiveIndex((i) => (i + 1) % visible.length);
                    }}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-black/20 bg-white transition hover:bg-[#171717] hover:text-white"
                    aria-label="Next project"
                  >
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Category Filters + Full Archive Grid Underneath */}
          <div className="space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-4">
              <div className="font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-[#8D8A84]">
                FILTER BY DISCIPLINE ({visible.length} CASE STUDIES)
              </div>
              <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => {
                      playMicroClick();
                      setCategory(cat);
                      setActiveIndex(0);
                    }}
                    className={`truncate rounded-full px-3 py-2 text-center font-mono text-[10px] font-bold transition sm:px-4 sm:py-1.5 sm:text-xs ${
                      category === cat
                        ? "bg-[#171717] text-[#CEE49F]"
                        : "border border-black/15 bg-white/80 hover:bg-[#DDE4C3]"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div data-reveal className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {visible.map((proj, i) => (
                <SpotlightCard
                  key={proj.id}
                  spotColor="rgba(206, 228, 159, 0.25)"
                  className="group cursor-pointer rounded-3xl border border-black/10 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-xl"
                >
                  <article
                    onClick={() => {
                      playMicroClick();
                      setActiveIndex(i);
                      onSelectProject(proj);
                    }}
                  >
                    <div className="relative aspect-[16/10] overflow-hidden bg-black">
                      <img
                        src={proj.image}
                        alt={proj.title}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                      <span className="absolute bottom-3 right-3 rounded-full bg-[#CEE49F] px-3 py-0.5 font-mono text-[10px] font-bold text-[#0F0F0F]">
                        {proj.headlineMetric}
                      </span>
                    </div>
                    <div className="p-6">
                      <div className="flex items-center justify-between font-mono text-[10px] font-bold uppercase text-[#8D8A84]">
                        <span>
                          {proj.code} · {proj.category} · {proj.year}
                        </span>
                        <ArrowUpRight className="h-3.5 w-3.5 text-[#171717] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </div>
                      <h2 className="mt-2 text-xl font-bold">{proj.title}</h2>
                      <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#171717]/75">
                        {proj.summary}
                      </p>
                    </div>
                  </article>
                </SpotlightCard>
              ))}
            </div>
          </div>
        </section>
      )}
    </SubpageWrapper>
  );
}
