"use client";

import {
  Aperture,
  Camera,
  CheckCircle2,
  Clock,
  Coffee,
  Cuboid,
  Layers,
  LayoutGrid,
  Move,
  Music,
  PenTool,
  RotateCcw,
  Zap,
} from "lucide-react";
import { useRef, useState } from "react";
import { SakthiPoseCanvas } from "@/components/shared/SakthiPoseCanvas";
import { SubpageWrapper } from "@/components/shared/SubpageWrapper";
import { EXPERIENCE, PROFILE } from "@/data/portfolio";
import { playMicroClick } from "@/lib/audio";

const STUDIO_HOURS = [
  {
    time: "08:30",
    label: "Filter Coffee & Audit",
    note: "Reviewing Sentry/Analytics drop-offs and triaging complex multi-step UI bottlenecks over my first cup.",
    focus: "Product Strategy · Field Data",
  },
  {
    time: "11:30",
    label: "Figma System Architecture",
    note: "Building tokenized Auto Layout states, keyboard focus rings, and strict WCAG 2.1 AA contrast variables.",
    focus: "Figma Tokens · A11y 97",
  },
  {
    time: "15:00",
    label: "Frontend Production Ship",
    note: "Translating specs cleanly into HTML5, CSS3, React / Next.js, or ASP.NET views right alongside engineering.",
    focus: "React · Next.js · ASP.NET",
  },
  {
    time: "18:30",
    label: "35mm Street Walk & 3D Lab",
    note: "Observing Bengaluru street signage legibility at golden hour before tinkering in Blender and WebGL.",
    focus: "Photography · Blender 5.3",
  },
] as const;

const DESK_ITEMS = [
  {
    id: "figma",
    label: "Figma Tokens Sheet",
    tag: "SYSTEM · 25+ COMPONENTS",
    story: "Semantic color, elevation & spacing tokens mapping Figma directly to Tailwind & ASP.NET views.",
    color: "bg-[#CEE49F] text-[#0F0F0F]",
    mess: { x: -12, y: 8, rot: -7 },
  },
  {
    id: "phone",
    label: "Mobile Test Rig",
    tag: "375PX · OUTDOOR UX",
    story: "Checked outdoor sunlight contrast and thumb-reach zones daily while shipping Namma Vazhi.",
    color: "bg-[#171717] text-white",
    mess: { x: 14, y: -10, rot: 7 },
  },
  {
    id: "notebook",
    label: "Dot-Grid Sketchbook",
    tag: "FLOWS · WIREFRAMES",
    story: "Every 5-step approval bottleneck starts as rough paper arrows before any screen is drawn.",
    color: "bg-[#FAF8F4] text-[#171717] border border-black/15",
    mess: { x: -6, y: 12, rot: -4 },
  },
  {
    id: "coffee",
    label: "South Indian Filter Coffee",
    tag: "MORNING RITUAL · FILTER",
    story: "Warm reset before untangling 20-field logistics forms and debugging subtle GLSL transitions.",
    color: "bg-[#EFE6D5] text-[#2A1D12] border border-black/10",
    mess: { x: 10, y: 6, rot: 5 },
  },
  {
    id: "a11y",
    label: "WCAG AA Contrast Deck",
    tag: "79 → 97 A11Y",
    story: "Audit checklist used across 59 SaaS modules to eliminate focus traps and low-contrast labels.",
    color: "bg-white text-[#171717] border border-black/15",
    mess: { x: -10, y: -6, rot: -8 },
  },
  {
    id: "blender",
    label: "Next.js & Blender 3D",
    tag: "MOTION · WEBGL",
    story: "Custom Mixamo animations, camera portals, and Nano Banana plates powering this studio portfolio.",
    color: "bg-[#1E293B] text-[#CEE49F]",
    mess: { x: 8, y: 10, rot: 4 },
  },
];

const HOBBIES = [
  {
    num: "01",
    title: "Photography",
    subtitle: "Light, streets & transit stories",
    detail:
      "I notice signage clutter, lighting contrast, and human movement on daily commutes—habits that sharpened how I frame visual hierarchy and outdoor legibility in Namma Vazhi.",
    badge: "GOLDEN HOUR · STREET",
    spec: "f/2.0 · 1/500s · ISO 200",
    footerLabel: "35mm Film Viewfinder",
    frameType: "camera" as const,
    tint: "from-[#1F2421] to-[#111513]",
    icon: Camera,
    headerIcon: Aperture,
  },
  {
    num: "02",
    title: "3D & Interactive Motion",
    subtitle: "Blender rigs, lighting & tactile web portals",
    detail:
      "Outside client Figma sprints, I sculpt props, tune 3D Mixamo characters, and prototype WebGL camera transitions that make web interfaces feel alive instead of static slides.",
    badge: "BLENDER 5.3 · THREE.JS · GLSL",
    spec: "60 FPS · Custom Shaders",
    footerLabel: "3D Viewport & Stage",
    frameType: "blueprint" as const,
    tint: "from-[#0F172A] to-[#1E293B]",
    icon: Cuboid,
    headerIcon: Cuboid,
  },
  {
    num: "03",
    title: "Paper Flow Sketching",
    subtitle: "Think with a pen before opening Figma",
    detail:
      "Every complex 5-step approval or booking screen starts as arrows and boxes on a physical notebook page—keeping state transitions honest before pixels ever lock in.",
    badge: "PEN & WHITEBOARD FIRST",
    spec: "01 Listen → 04 Iterate",
    footerLabel: "Dot-Grid Sketchbook",
    frameType: "dotgrid" as const,
    tint: "from-[#27231E] to-[#171512]",
    icon: PenTool,
    headerIcon: PenTool,
  },
  {
    num: "04",
    title: "Music & Groove Sync",
    subtitle: "Lo-fi chords, rhythm & weekend unwind",
    detail:
      "I unwind with warm Rhodes loops, acoustic chords, and rhythm-synced motion experiments (you can test the studio groove directly on the Playground page).",
    badge: "94–118 BPM · SYNTH GROOVE",
    spec: "Cm7 · Web Audio Groove",
    footerLabel: "Studio Audio Loop",
    frameType: "equalizer" as const,
    tint: "from-[#0B2B22] to-[#081615]",
    icon: Music,
    headerIcon: Music,
  },
  {
    num: "05",
    title: "Coffee & Field Observation",
    subtitle: "Watching how real people actually use tools",
    detail:
      "From local bus commuters checking schedules in bright noon sun to dispatchers juggling 20+ form fields—quietly observing real habits is my favourite source of clarity.",
    badge: "FIELD UX · BENGALURU",
    spec: "22+ Interviews · Field UX",
    footerLabel: "Bengaluru Field Notes",
    frameType: "fieldnote" as const,
    tint: "from-[#2D1F14] to-[#19120B]",
    icon: Coffee,
    headerIcon: Coffee,
  },
];

export default function AboutPage() {
  const [deskMode, setDeskMode] = useState<"mess" | "tidy" | "stack">("mess");
  const [selectedItemId, setSelectedItemId] = useState(DESK_ITEMS[0].id);
  const [dragOffsets, setDragOffsets] = useState<Record<string, { x: number; y: number }>>({});
  const dragRef = useRef<{ id: string; startX: number; startY: number; origX: number; origY: number } | null>(null);
  const [activeHobby, setActiveHobby] = useState(HOBBIES[0].num);
  const [hourIdx, setHourIdx] = useState(0);

  const selectedHobby = HOBBIES.find((h) => h.num === activeHobby) ?? HOBBIES[0];
  const selectedDeskItem = DESK_ITEMS.find((d) => d.id === selectedItemId) ?? DESK_ITEMS[0];
  const activeHour = STUDIO_HOURS[hourIdx] ?? STUDIO_HOURS[0];

  const onCardPointerDown = (id: string, e: React.PointerEvent<HTMLDivElement>) => {
    setSelectedItemId(id);
    const cur = dragOffsets[id] ?? { x: 0, y: 0 };
    dragRef.current = { id, startX: e.clientX, startY: e.clientY, origX: cur.x, origY: cur.y };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const onCardPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d) return;
    setDragOffsets((prev) => ({
      ...prev,
      [d.id]: { x: d.origX + (e.clientX - d.startX), y: d.origY + (e.clientY - d.startY) },
    }));
  };

  const onCardPointerUp = () => {
    dragRef.current = null;
  };

  return (
    <SubpageWrapper>
      {() => (
        <section className="mx-auto max-w-7xl space-y-14 px-4 py-6 sm:space-y-20 sm:px-10 sm:py-8">
          {/* Clean Aligned Intro + Interactive 3D Signature Header */}
          <div className="space-y-8 border-b border-black/10 pb-12">
            <div className="grid gap-6 font-mono text-xs text-[#171717]/80 sm:grid-cols-2">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#8D8A84]">
                  ABOUT ME · STUDIO SUMMARY
                </div>
                <p className="mt-2 max-w-md font-sans text-sm leading-relaxed">
                  Interfaces, design systems, 3D prototypes &amp; frontend execution from Bengaluru—built so users never stall and teams ship clean.
                </p>
              </div>
              <div className="sm:text-right">
                <div className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#8D8A84]">
                  DIRECT CONTACT
                </div>
                <div className="mt-2 font-sans text-sm font-semibold">{PROFILE.name}</div>
                <div className="text-xs text-[#171717]/75">{PROFILE.email}</div>
              </div>
            </div>

            <h1 className="text-4xl font-semibold leading-[0.94] tracking-[-0.04em] sm:text-7xl lg:text-[92px]">
              {PROFILE.name}
            </h1>

            {/* Cleanly Aligned 3-Part Summary Strip (01 Summary | 02 Craft | 3D Sakthi) */}
            <div className="grid items-center gap-8 lg:grid-cols-12">
              <div className="space-y-6 lg:col-span-7">
                <div className="grid gap-6 rounded-3xl border border-black/10 bg-[#FAF8F4] p-6 sm:grid-cols-2">
                  <div>
                    <div className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#8D8A84]">
                      01 · USER CLARITY FIRST
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-[#171717]/85">
                      Great product interfaces start by watching real users struggle, clearing away unnecessary friction, and validating decisions directly in code.
                    </p>
                  </div>
                  <div>
                    <div className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#8D8A84]">
                      02 · END-TO-END OWNERSHIP
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-[#171717]/85">
                      At Flow Logistics LLP &amp; across freelance sprints, I carry products from whiteboard discovery to Figma tokens and live React / ASP.NET views.
                    </p>
                  </div>
                </div>

                {/* Interactive Day in My Bengaluru Studio Scrubber (Unique to About) */}
                <div className="space-y-3 rounded-3xl border border-black/10 bg-white/90 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-widest text-[#8D8A84]">
                      <Clock className="h-3.5 w-3.5 text-[#171717]" />
                      DAY IN MY BENGALURU STUDIO
                    </span>
                    <div className="grid w-full grid-cols-2 gap-1.5 sm:flex sm:w-auto sm:flex-wrap">
                      {STUDIO_HOURS.map((hr, idx) => (
                        <button
                          key={hr.time}
                          type="button"
                          onClick={() => {
                            playMicroClick(640 + idx * 35);
                            setHourIdx(idx);
                          }}
                          className={`rounded-full px-3 py-1.5 text-center font-mono text-[10px] font-bold transition sm:py-1 ${
                            hourIdx === idx
                              ? "bg-[#171717] text-[#CEE49F]"
                              : "border border-black/10 bg-[#FAF8F4] hover:bg-[#DDE4C3]"
                          }`}
                        >
                          {hr.time} IST
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="rounded-2xl bg-[#FAF8F4] p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-bold text-[#171717]">{activeHour.label}</span>
                      <span className="rounded-full bg-[#CEE49F] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#0F0F0F]">
                        {activeHour.focus}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#171717]/80">{activeHour.note}</p>
                  </div>
                </div>
              </div>

              <div className="flex justify-center lg:col-span-5">
                <SakthiPoseCanvas
                  pose="rock"
                  className="h-72 w-full sm:h-[410px]"
                  scale={1.24}
                  cameraZ={4.25}
                  cameraY={0.08}
                  offsetY={-1.02}
                />
              </div>
            </div>
          </div>

          {/* Interactive DRAGGABLE Organised Chaos Desk (Drag items freely or Mess/Tidy/Stack!) */}
          <div className="rounded-[2rem] border border-black/10 bg-white p-7 shadow-sm sm:p-10">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-widest text-[#8D8A84]">
                  <Move className="h-3.5 w-3.5 text-[#171717]" />
                  <span>DRAG ANY ITEM TO REARRANGE MY DESK OR CLICK TO INSPECT</span>
                </div>
                <h2 className="mt-1 text-4xl font-semibold tracking-tight sm:text-5xl">
                  Organised <span className="font-serif font-normal italic">Chaos.</span>
                </h2>
              </div>
              <div className="grid w-full grid-cols-4 items-center gap-1 rounded-2xl border border-black/15 bg-[#FAF8F4] p-1 sm:flex sm:w-auto sm:gap-2 sm:rounded-full sm:p-1.5">
                {[
                  { id: "mess", label: "Mess", icon: Zap },
                  { id: "tidy", label: "Tidy", icon: LayoutGrid },
                  { id: "stack", label: "Stack", icon: Layers },
                ].map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    onClick={() => {
                      playMicroClick();
                      setDeskMode(id as "mess" | "tidy" | "stack");
                      setDragOffsets({});
                    }}
                    className={`inline-flex items-center justify-center gap-1 rounded-xl px-2 py-2 font-mono text-[11px] font-bold transition sm:gap-1.5 sm:rounded-full sm:px-4 sm:py-1.5 sm:text-xs ${
                      deskMode === id
                        ? "bg-[#171717] text-[#CEE49F]"
                        : "text-[#171717]/75 hover:bg-white"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span>{label}</span>
                  </button>
                ))}
                <button
                  onClick={() => {
                    playMicroClick(620);
                    setDragOffsets({});
                  }}
                  className="inline-flex items-center justify-center gap-1 rounded-xl px-2 py-2 font-mono text-[10px] font-bold text-[#8D8A84] hover:text-[#171717] sm:rounded-full sm:px-3 sm:py-1.5"
                  title="Reset dragged positions"
                >
                  <RotateCcw className="h-3 w-3 shrink-0" />
                  <span>Reset</span>
                </button>
              </div>
            </div>

            <div
              className={`mt-8 overflow-hidden px-2 sm:mt-10 sm:overflow-visible sm:px-0 ${
                deskMode === "stack"
                  ? "mx-auto flex max-w-xl flex-col gap-2"
                  : "grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3"
              }`}
            >
              {DESK_ITEMS.map((item) => {
                const isSelected = item.id === selectedItemId;
                const dOff = dragOffsets[item.id] ?? { x: 0, y: 0 };
                const base = deskMode === "mess" ? item.mess : { x: 0, y: 0, rot: 0 };
                return (
                  <div
                    key={item.id}
                    onPointerDown={(e) => onCardPointerDown(item.id, e)}
                    onPointerMove={onCardPointerMove}
                    onPointerUp={onCardPointerUp}
                    style={{
                      transform: `translate3d(${base.x + dOff.x}px, ${base.y + dOff.y}px, 0) rotate(${base.rot}deg)`,
                      touchAction: "pan-y",
                    }}
                    className={`cursor-grab select-none rounded-2xl p-6 shadow-md transition-shadow active:cursor-grabbing ${
                      item.color
                    } ${isSelected ? "ring-2 ring-[#171717] ring-offset-2 shadow-xl" : "hover:shadow-lg"}`}
                  >
                    <div className="flex items-center justify-between font-mono text-[10px] font-bold uppercase tracking-widest opacity-70">
                      <span>{item.tag}</span>
                      <span>{isSelected ? "ACTIVE ●" : "DRAG / TAP"}</span>
                    </div>
                    <div className="mt-2 text-lg font-bold">{item.label}</div>
                  </div>
                );
              })}
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-black/10 bg-[#FAF8F4] px-5 py-4">
              <div>
                <div className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#8D8A84]">
                  DESK INSPECTOR · {selectedDeskItem.label}
                </div>
                <p className="mt-1 text-sm font-medium text-[#171717]/85">
                  {selectedDeskItem.story}
                </p>
              </div>
              <span className="rounded-full bg-[#CEE49F] px-3 py-1 font-mono text-[10px] font-bold text-[#0F0F0F]">
                {selectedDeskItem.tag}
              </span>
            </div>
          </div>

          {/* Hobby Inspector Card — Mobile Click-and-Dropdown Accordion + Desktop Side Preview */}
          <div className="grid items-start gap-6 border-t border-black/10 pt-10 sm:gap-10 sm:pt-14 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-5">
              <div className="font-sans text-xs font-medium text-[#6B6964]">
                Beyond pixels · {selectedHobby.footerLabel}
              </div>
              <h2 className="text-4xl font-semibold tracking-tight sm:text-5xl">
                Personal{" "}
                <span className="font-serif font-normal italic">Hobbies.</span>
              </h2>
              <p className="text-xs text-[#171717]/65 lg:hidden">
                Tap any hobby below to open its studio card right in place.
              </p>

              {/* Desktop Static Side Preview Card */}
              {(() => {
                const HobbyBadgeIcon = selectedHobby.headerIcon;
                const ft = selectedHobby.frameType;
                return (
                  <div
                    className={`relative mt-6 hidden overflow-hidden rounded-3xl border bg-gradient-to-br p-7 text-[#FFFAF3] shadow-xl lg:block ${selectedHobby.tint} ${
                      ft === "fieldnote"
                        ? "border-amber-200/25 ring-1 ring-inset ring-amber-200/15"
                        : ft === "blueprint"
                        ? "border-sky-300/25"
                        : ft === "equalizer"
                        ? "border-emerald-300/25"
                        : "border-white/15"
                    }`}
                  >
                    {/* Per-hobby distinct border treatment */}
                    {ft === "camera" && (
                      <>
                        <span className="pointer-events-none absolute top-4 left-4 h-4 w-4 border-t-2 border-l-2 border-[#DDE4C3]/80" />
                        <span className="pointer-events-none absolute top-4 right-4 h-4 w-4 border-t-2 border-r-2 border-[#DDE4C3]/80" />
                        <span className="pointer-events-none absolute bottom-4 left-4 h-4 w-4 border-b-2 border-l-2 border-[#DDE4C3]/80" />
                        <span className="pointer-events-none absolute bottom-4 right-4 h-4 w-4 border-b-2 border-r-2 border-[#DDE4C3]/80" />
                      </>
                    )}
                    {ft === "blueprint" && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-2.5 rounded-2xl border border-dashed border-sky-300/25"
                      />
                    )}
                    {ft === "dotgrid" && (
                      <div
                        aria-hidden="true"
                        style={{
                          backgroundImage: "radial-gradient(rgba(255,255,255,0.12) 1px, transparent 1px)",
                          backgroundSize: "14px 14px",
                        }}
                        className="pointer-events-none absolute inset-0"
                      />
                    )}
                    {ft === "equalizer" && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-7 top-3 flex h-1 gap-1.5 opacity-60"
                      >
                        <span className="h-full flex-1 rounded-full bg-emerald-300/50" />
                        <span className="h-full flex-1 rounded-full bg-emerald-300/80" />
                        <span className="h-full flex-1 rounded-full bg-emerald-300/40" />
                        <span className="h-full flex-1 rounded-full bg-emerald-300/70" />
                      </div>
                    )}
                    {ft === "fieldnote" && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-3 rounded-2xl border border-amber-100/15"
                      />
                    )}

                    <div className="relative z-10 flex items-center justify-between font-mono text-[10px] font-bold uppercase tracking-widest text-[#DDE4C3]">
                      <span>
                        {selectedHobby.num} · {selectedHobby.badge}
                      </span>
                      <HobbyBadgeIcon
                        className={`h-4 w-4 ${ft === "camera" ? "animate-spin" : ""}`}
                        style={ft === "camera" ? { animationDuration: "12s" } : undefined}
                      />
                    </div>
                    <h3 className="relative z-10 mt-4 text-2xl font-bold">{selectedHobby.title}</h3>
                    <div className="relative z-10 text-xs font-medium text-white/65">
                      {selectedHobby.subtitle}
                    </div>
                    <p className="relative z-10 mt-3 text-sm leading-relaxed text-white/85">
                      {selectedHobby.detail}
                    </p>
                    <div className="relative z-10 mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-white/15 pt-3 font-mono text-[10px] text-[#DDE4C3]">
                      <span>{selectedHobby.spec}</span>
                      <span>{selectedHobby.footerLabel}</span>
                    </div>
                  </div>
                );
              })()}
            </div>

            <div className="divide-y divide-black/10 border-y border-black/10 lg:col-span-7">
              {HOBBIES.map((hobby) => {
                const active = hobby.num === activeHobby;
                const Icon = hobby.icon;
                const HobbyBadgeIcon = hobby.headerIcon;
                const ft = hobby.frameType;
                return (
                  <div key={hobby.num} className="py-1">
                    <button
                      type="button"
                      onClick={() => {
                        playMicroClick(640);
                        setActiveHobby(hobby.num);
                      }}
                      className={`group flex w-full items-center justify-between gap-4 py-4 text-left transition sm:py-5 ${
                        active ? "opacity-100" : "opacity-75 hover:opacity-100"
                      }`}
                    >
                      <div className="flex items-baseline gap-4 sm:gap-5">
                        <span className={`font-mono text-xs font-bold ${active ? "text-[#171717]" : "text-[#8D8A84]"}`}>
                          {hobby.num}
                        </span>
                        <div>
                          <div className="text-xl font-semibold tracking-tight transition-transform group-hover:translate-x-1 sm:text-3xl">
                            {hobby.title}
                          </div>
                          <div className="mt-0.5 text-xs text-[#171717]/70">{hobby.subtitle}</div>
                        </div>
                      </div>
                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition ${
                          active
                            ? "scale-110 border-[#171717] bg-[#CEE49F] text-[#0F0F0F]"
                            : "border-black/15 bg-white group-hover:bg-[#171717] group-hover:text-white"
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                    </button>

                    {/* Mobile Inline Dropdown Detail Card (only visible below lg) */}
                    {active && (
                      <div
                        className={`relative mb-4 overflow-hidden rounded-2xl border bg-gradient-to-br p-5 text-[#FFFAF3] shadow-lg lg:hidden ${hobby.tint} ${
                          ft === "fieldnote"
                            ? "border-amber-200/25 ring-1 ring-inset ring-amber-200/15"
                            : ft === "blueprint"
                            ? "border-sky-300/25"
                            : ft === "equalizer"
                            ? "border-emerald-300/25"
                            : "border-white/15"
                        }`}
                      >
                        {ft === "camera" && (
                          <>
                            <span className="pointer-events-none absolute top-3 left-3 h-3.5 w-3.5 border-t-2 border-l-2 border-[#DDE4C3]/80" />
                            <span className="pointer-events-none absolute top-3 right-3 h-3.5 w-3.5 border-t-2 border-r-2 border-[#DDE4C3]/80" />
                            <span className="pointer-events-none absolute bottom-3 left-3 h-3.5 w-3.5 border-b-2 border-l-2 border-[#DDE4C3]/80" />
                            <span className="pointer-events-none absolute bottom-3 right-3 h-3.5 w-3.5 border-b-2 border-r-2 border-[#DDE4C3]/80" />
                          </>
                        )}
                        {ft === "blueprint" && (
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-2 rounded-xl border border-dashed border-sky-300/25"
                          />
                        )}
                        {ft === "dotgrid" && (
                          <div
                            aria-hidden="true"
                            style={{
                              backgroundImage: "radial-gradient(rgba(255,255,255,0.12) 1px, transparent 1px)",
                              backgroundSize: "14px 14px",
                            }}
                            className="pointer-events-none absolute inset-0"
                          />
                        )}
                        {ft === "equalizer" && (
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-5 top-2.5 flex h-1 gap-1.5 opacity-60"
                          >
                            <span className="h-full flex-1 rounded-full bg-emerald-300/50" />
                            <span className="h-full flex-1 rounded-full bg-emerald-300/80" />
                            <span className="h-full flex-1 rounded-full bg-emerald-300/40" />
                            <span className="h-full flex-1 rounded-full bg-emerald-300/70" />
                          </div>
                        )}
                        {ft === "fieldnote" && (
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-2.5 rounded-xl border border-amber-100/15"
                          />
                        )}

                        <div className="relative z-10 flex items-center justify-between gap-2 font-mono text-[10px] font-bold uppercase tracking-widest text-[#DDE4C3]">
                          <span>
                            {hobby.num} · {hobby.badge}
                          </span>
                          <HobbyBadgeIcon
                            className={`h-4 w-4 shrink-0 ${ft === "camera" ? "animate-spin" : ""}`}
                            style={ft === "camera" ? { animationDuration: "12s" } : undefined}
                          />
                        </div>
                        <p className="relative z-10 mt-3 text-xs leading-relaxed text-white/85">
                          {hobby.detail}
                        </p>
                        <div className="relative z-10 mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/15 pt-2.5 font-mono text-[9.5px] text-[#DDE4C3]">
                          <span>{hobby.spec}</span>
                          <span>{hobby.footerLabel}</span>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {EXPERIENCE.map((exp) => (
              <div key={exp.id} className="rounded-3xl border border-black/10 bg-white p-7 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-[#171717] px-3 py-1 font-mono text-[10px] font-bold text-[#CEE49F]">
                    {exp.period}
                  </span>
                  <span className="font-mono text-xs text-[#8D8A84]">{exp.location}</span>
                </div>
                <h3 className="mt-4 text-2xl font-bold">{exp.role}</h3>
                <div className="text-sm font-medium text-[#171717]/70">{exp.company}</div>
                <ul className="mt-5 space-y-2.5 text-sm text-[#171717]/85">
                  {exp.highlights.map((h, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}
    </SubpageWrapper>
  );
}
