"use client";

import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  CheckCircle2,
  Copy,
  FileText,
  GraduationCap,
  Grid,
  MessageSquare,
  Moon,
  Sparkles,
  Sun,
  Sunrise,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  BlurSplitText,
  MagneticPill,
  ScrambleMetric,
  SpotlightCard,
} from "@/components/motion/PremiumMotion";
import {
  EDUCATION,
  EXPERIENCE,
  HERO_IMPACT_METRICS,
  PROCESS_STEPS,
  PROFILE,
  PROJECTS,
  ProjectCaseStudy,
  SKILL_GROUPS,
} from "@/data/portfolio";
import { playMicroClick } from "@/lib/audio";
import { useHolidayMode } from "@/lib/holiday";
import { scrollToTopSmooth } from "@/lib/scroll";
import { AvatarPose, DanceStyle } from "@/lib/three/SakthiAvatarGLB";
import { HeadPreloader } from "./HeadPreloader";
import {
  DEFAULT_HERO_WORLD,
  HeroWorldConfig,
  HeroWorldControls,
  formatHourLabel,
} from "./HeroWorldControls";
import { SkyState, SkyStudioStage } from "./SkyStudioStage";
import { CertificationArcShowcase } from "./shared/CertificationArcShowcase";
import { LiveClock } from "./shared/LiveClock";
import { SakthiLogo } from "./shared/SakthiLogo";
import { SakthiPoseCanvas } from "./shared/SakthiPoseCanvas";
import { StudioNavbar } from "./shared/StudioNavbar";

const IMPACT_STORIES = [
  {
    code: "01",
    badge: "FLOW LOGISTICS · B2B SAAS",
    metric: "75% Fewer Booking Errors",
    quote:
      "Redesigned 20+ booking and operational screens in Figma with mandatory-field hierarchy—cutting shipment errors from 4 in 10 down to 1 in 10 across 15+ validated client users.",
  },
  {
    code: "02",
    badge: "GOOGLE ANALYTICS · BEFORE / AFTER",
    metric: "35% Faster Booking (10m → 6.5m)",
    quote:
      "Rebuilt the booking flow in HTML5, CSS3, and JavaScript inside ASP.NET views, improving dispatcher task completion by 25%.",
  },
  {
    code: "03",
    badge: "WCAG 2.1 AA · 59 MODULES",
    metric: "Lighthouse A11y 79 → 97",
    quote:
      "Built 25+ reusable Figma components and shipped WCAG AA contrast fixes and keyboard states across all 59 enterprise modules.",
  },
  {
    code: "04",
    badge: "FREELANCE · FRAMER IN 2 WEEKS",
    metric: "1 → 6 Interview Calls / 10 Apps",
    quote:
      "Designed and launched a conversion-focused portfolio site for a video editor in 2 weeks; client callbacks jumped 6×.",
  },
  {
    code: "05",
    badge: "NAMMA VAZHI · LIVE ON VERCEL",
    metric: "45,403 Stops · 38 Districts",
    quote:
      "Built a mobile-first Tamil Nadu bus discovery companion with 5 km nearby search, 2-leg routing, and 15m → 2m admin updates.",
  },
  {
    code: "06",
    badge: "CLIENTFLOW · 22 AGENCY INTERVIEWS",
    metric: "5+ Approval Steps → 3",
    quote:
      "Discovered 14 of 22 agencies lose leads inside WhatsApp/email and unified enquiry + sign-off into 2 role-based flows.",
  },
];

const FEATURED_ORBIT = PROJECTS.slice(0, 6);

export function SkyStudioPortfolio({
  onSelectProject,
  onOpenResume,
  onOpenAssistant,
  onOpenPalette,
  soundOn,
  onToggleSound,
}: {
  onSelectProject: (p: ProjectCaseStudy) => void;
  onOpenResume: () => void;
  onOpenAssistant: () => void;
  onOpenPalette: () => void;
  soundOn: boolean;
  onToggleSound: () => void;
}) {
  const [sky, setSky] = useState<SkyState>("auto");
  const [holidayMode] = useHolidayMode();
  const [worldConfig, setWorldConfig] = useState<HeroWorldConfig>(DEFAULT_HERO_WORLD);
  const [autoPhase, setAutoPhase] = useState<"day" | "sunset" | "night">("day");
  const [avatarReady, setAvatarReady] = useState(false);
  const [preloadDone, setPreloadDone] = useState(false);
  const [storyIdx, setStoryIdx] = useState(0);
  const [orbitOffset, setOrbitOffset] = useState(0);
  const [orbitPullCount, setOrbitPullCount] = useState(0);
  const [danceStyle, setDanceStyle] = useState<DanceStyle>("hiphop");
  const [activeProcess, setActiveProcess] = useState(PROCESS_STEPS[0].id);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [inHeroView, setInHeroView] = useState(true);
  const [viewportW, setViewportW] = useState(1280);
  const [mobileSkillIdx, setMobileSkillIdx] = useState(0);
  const inHeroRef = useRef(true);

  // Refs for zero-re-render 60fps sticky scroll animations & sky indicator
  const heroSecRef = useRef<HTMLElement | null>(null);
  const heroCopyRef = useRef<HTMLDivElement | null>(null);
  const nameMarqueeRef = useRef<HTMLDivElement | null>(null);
  const workSecRef = useRef<HTMLElement | null>(null);
  const laptopSecRef = useRef<HTMLElement | null>(null);
  const laptopHeadRef = useRef<HTMLDivElement | null>(null);
  const expSecRef = useRef<HTMLElement | null>(null);
  const craftSecRef = useRef<HTMLElement | null>(null);
  const craftHeadRef = useRef<HTMLDivElement | null>(null);
  const procSecRef = useRef<HTMLElement | null>(null);
  const skyTrackDotRef = useRef<HTMLSpanElement | null>(null);
  const skyClockRef = useRef<HTMLSpanElement | null>(null);
  const lastSkyMinuteRef = useRef<number>(-1);
  const oopsRef = useRef<HTMLDivElement | null>(null);

  const [scrollOrbitAngle, setScrollOrbitAngle] = useState(0);

  // Ensure page refresh on home always starts cleanly at Hero unless deep-linked via #hash
  useEffect(() => {
    if (typeof window === "undefined") return;
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    const resetHomeScroll = () => {
      if (!window.location.hash) {
        window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
        window.dispatchEvent(new Event("sakthi-reset-scroll"));
      }
    };
    resetHomeScroll();
    const rafId = requestAnimationFrame(resetHomeScroll);
    window.addEventListener("pageshow", resetHomeScroll);
    const syncW = () => setViewportW(window.innerWidth);
    syncW();
    window.addEventListener("resize", syncW, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pageshow", resetHomeScroll);
      window.removeEventListener("resize", syncW);
    };
  }, []);

  // Sticky Hero choreography (copy fade, sliding name, diagonal white page peel) + Experience Oops!
  useEffect(() => {
    let raf = 0;
    let lastBucket = -1;
    let lastSy = -1;
    let lastVh = -1;

    const tick = () => {
      raf = requestAnimationFrame(tick);
      const sy = window.scrollY;
      const vh = Math.max(window.innerHeight, 1);
      if (sy === lastSy && vh === lastVh) return;
      lastSy = sy;
      lastVh = vh;

      if (heroSecRef.current) {
        const r = heroSecRef.current.getBoundingClientRect();
        const total = Math.max(r.height - vh, 1);
        const p = Math.max(0, Math.min(1, -r.top / total));

        const nowInHero = p < 0.36;
        if (nowInHero !== inHeroRef.current) {
          inHeroRef.current = nowInHero;
          setInHeroView(nowInHero);
        }

        if (heroCopyRef.current) {
          const fade = Math.max(0, 1 - Math.max(0, p - 0.32) * 5.2);
          heroCopyRef.current.style.opacity = `${fade}`;
          heroCopyRef.current.style.pointerEvents = fade < 0.1 ? "none" : "auto";
        }

        if (nameMarqueeRef.current) {
          const show = p > 0.44 ? Math.min(1, (p - 0.44) * 5) : 0;
          const shift = Math.max(0, p - 0.44) * 1100;
          nameMarqueeRef.current.style.opacity = `${show * 0.22}`;
          nameMarqueeRef.current.style.transform = `translate3d(${420 - shift}px, 0, 0)`;
        }
      }

      if (workSecRef.current) {
        const r = workSecRef.current.getBoundingClientRect();
        const total = Math.max(r.height - vh, 1);
        const wp = Math.max(0, Math.min(1, -r.top / total));
        const steps = window.innerWidth < 768 ? 48 : 180;
        const quantized = Math.round(wp * steps) / steps;
        if (Math.abs(quantized - lastBucket) > 0.012) {
          lastBucket = quantized;
          setScrollOrbitAngle(quantized * Math.PI * 2);
        }
      }

      if (laptopSecRef.current && laptopHeadRef.current) {
        const r = laptopSecRef.current.getBoundingClientRect();
        const total = Math.max(r.height - vh, 1);
        const lp = Math.max(0, Math.min(1, -r.top / total));
        const fadeOut = Math.max(0, 1 - Math.max(0, lp - 0.12) * 5.2);
        laptopHeadRef.current.style.opacity = `${fadeOut}`;
        laptopHeadRef.current.style.transform = `translate3d(0, ${-lp * 60}px, 0)`;

        // Reveal #experience strictly AFTER 3D laptop screen fills viewport & exits (0.81 -> 0.95) or once laptop-portal scrolls completely past
        if (expSecRef.current) {
          const expTop = expSecRef.current.getBoundingClientRect().top;
          const rev = Math.max(
            Math.max(0, Math.min(1, (lp - 0.81) / 0.14)),
            expTop <= 2 ? 1 : 0
          );
          expSecRef.current.style.opacity = `${rev}`;
          expSecRef.current.style.pointerEvents = rev > 0.35 ? "auto" : "none";
          expSecRef.current.style.transform =
            rev >= 0.99 ? "none" : `scale(${0.95 + rev * 0.05})`;
        }
      }

      if (craftSecRef.current && craftHeadRef.current) {
        const r = craftSecRef.current.getBoundingClientRect();
        const total = Math.max(r.height - vh, 1);
        const wp = Math.max(0, Math.min(1, -r.top / total));
        const fadeOut = Math.max(0, 1 - Math.max(0, wp - 0.22) * 5.2);
        craftHeadRef.current.style.opacity = `${fadeOut}`;
        craftHeadRef.current.style.transform = `translate3d(0, ${-wp * 45}px, 0)`;

        // Reveal #process strictly AFTER 3D whiteboard zooms full-bleed & exits (0.81 -> 0.95) or once craft scrolls past
        if (procSecRef.current) {
          const procTop = procSecRef.current.getBoundingClientRect().top;
          const rev = Math.max(
            Math.max(0, Math.min(1, (wp - 0.81) / 0.14)),
            procTop <= 2 ? 1 : 0
          );
          procSecRef.current.style.opacity = `${rev}`;
          procSecRef.current.style.pointerEvents = rev > 0.35 ? "auto" : "none";
          procSecRef.current.style.transform =
            rev >= 0.99 ? "none" : `scale(${0.95 + rev * 0.05})`;
        }
      }

      if (expSecRef.current && oopsRef.current) {
        const r = expSecRef.current.getBoundingClientRect();
        const skillsEl = document.getElementById("skills-rock");
        const span = skillsEl
          ? Math.max(skillsEl.getBoundingClientRect().top - r.top, 1)
          : Math.max(r.height, 1);
        const ep = Math.max(0, Math.min(1, -r.top / span));
        // Synced directly to 3D Stage (idx===5): pushed/stumble happens at prog 0.68..0.85!
        const oopsVisible = ep >= 0.68 && ep <= 0.85 ? 1 : 0;
        oopsRef.current.style.opacity = `${oopsVisible}`;
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const effectivePhase = sky === "auto" ? autoPhase : sky;
  const isLightSky = effectivePhase === "day";
  const isWarmDayOrSunset = effectivePhase !== "night";
  const heroInk = isLightSky
    ? "text-[#18181B]"
    : "text-[#FFFAF3] [text-shadow:0_2px_14px_rgba(12,15,24,0.68)]";
  const skyGlassCard = isWarmDayOrSunset
    ? "border-black/10 bg-[#FAF8F4]/95 text-[#18181B] shadow-[0_12px_32px_rgba(15,23,42,0.10)] md:bg-[#FAF8F4]/90 md:backdrop-blur-xl"
    : "border-white/14 bg-[#16181C]/94 text-[#F4F1EA] shadow-[0_14px_38px_rgba(0,0,0,0.42)] md:bg-[#16181C]/88 md:backdrop-blur-xl";
  const skyPillBtn = isWarmDayOrSunset
    ? "border-black/12 bg-[#FAF8F4]/95 text-[#18181B] md:bg-[#FAF8F4]/90 md:backdrop-blur-md hover:bg-[#18181B] hover:text-[#FAF8F4]"
    : "border-white/18 bg-[#16181C]/92 text-[#F4F1EA] md:bg-[#16181C]/84 md:backdrop-blur-md hover:bg-[#DDE4C3] hover:text-[#18181B]";

  const currentStory = IMPACT_STORIES[storyIdx];
  const currentProcess =
    PROCESS_STEPS.find((s) => s.id === activeProcess) ?? PROCESS_STEPS[0];

  return (
    <div className="relative min-h-screen w-full overflow-x-clip selection:bg-[#DDE4C3] selection:text-[#0F0F0F]">
      {/* Rotating 3D Head Studio Preloader */}
      {!preloadDone && (
        <HeadPreloader
          avatarReady={avatarReady}
          onDone={() => {
            if (typeof window !== "undefined" && !window.location.hash) {
              window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
              window.dispatchEvent(new Event("sakthi-reset-scroll"));
            }
            setPreloadDone(true);
          }}
        />
      )}

      {/* Fixed 3-Surface Liquid GLSL + 3D Scroll Stage */}
      <SkyStudioStage
        skyState={sky}
        worldConfig={worldConfig}
        holidayMode={holidayMode}
        workView="orbit"
        danceStyle={danceStyle}
        orbitPullCount={orbitPullCount}
        onAvatarReady={() => setAvatarReady(true)}
        onAutoPhaseChange={setAutoPhase}
        onSkyValueChange={(sv) => {
          if (skyTrackDotRef.current) {
            skyTrackDotRef.current.style.left = `${(37.5 + Math.max(0, Math.min(2, sv)) * 25).toFixed(2)}%`;
          }
        }}
        onSkyHourChange={(hour24) => {
          const mins = Math.floor(hour24 * 60);
          if (mins !== lastSkyMinuteRef.current && skyClockRef.current) {
            lastSkyMinuteRef.current = mins;
            skyClockRef.current.textContent = formatHourLabel(hour24);
          }
        }}
      />

      {/* Architectural Full-Height Column Hairlines */}
      <div
        className={`pointer-events-none fixed inset-0 z-[1] ${
          isLightSky ? "col-lines" : "col-lines-dark"
        }`}
      />

      <StudioNavbar
        soundOn={soundOn}
        onToggleSound={onToggleSound}
        onOpenResume={onOpenResume}
        onOpenPalette={onOpenPalette}
        onOpenAssistant={onOpenAssistant}
        scenicHide={worldConfig.hideHeroText && inHeroView}
      />

      {/* =====================================================================
          ACT 1: STICKY PINNED HERO STAGE (235vh: Seated -> Push Desk + Sliding Name -> Workstation)
      ===================================================================== */}
      <section
        id="hero"
        ref={heroSecRef}
        className={`relative z-10 h-[155vh] lg:h-[235vh] ${heroInk}`}
      >
        <div className="sticky top-0 flex h-[100dvh] flex-col justify-between overflow-hidden px-4 pt-18 pb-4 sm:px-10 sm:pt-20 sm:pb-8">
          {/* Subtle atmospheric bottom gradient so unboxed reference copy stays crisp across all worlds/skies */}
          <div
            className={`pointer-events-none absolute inset-x-0 bottom-0 h-[44vh] bg-gradient-to-t from-black/65 via-black/24 to-transparent transition-opacity duration-500 ${
              worldConfig.hideHeroText ? "opacity-0" : "opacity-100"
            }`}
          />
          {/* Sliding Thin Giant Name Behind Leaping Character */}
          <div className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 overflow-hidden">
            <div
              ref={nameMarqueeRef}
              className="whitespace-nowrap text-5xl font-light tracking-[-0.04em] opacity-0 will-change-transform sm:text-9xl lg:text-[138px]"
            >
              SRI SAKTHI KUMAR M — UI/UX DESIGNER
            </div>
          </div>

          {/* Unboxed Hero Foreground Copy (fades on scroll OR when Hide Hero Text scenic toggle is enabled!) */}
          <div
            ref={heroCopyRef}
            className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-between will-change-[opacity]"
          >
            <div
              className={`pt-1 text-center transition-opacity duration-500 sm:pt-2 ${
                worldConfig.hideHeroText ? "pointer-events-none opacity-0" : "opacity-100"
              }`}
            >
              <h1 className="mx-auto max-w-4xl text-[30px] font-semibold leading-[0.98] tracking-[-0.035em] sm:text-6xl lg:text-[74px]">
                <BlurSplitText as="span" text="Interfaces That Earn Trust." />
                <br />
                <BlurSplitText as="span" text="Flows That Ship Clean." delay={0.22} />
              </h1>
            </div>

            <div className="mt-auto grid items-end gap-3 pb-1 sm:grid-cols-12 sm:gap-6">
              {/* Left-Edge Unboxed Reference Atmospheric Sky & Annotation Cluster (Matches Reference Layout) */}
              <div className="sm:col-span-6">
                <div className="inline-block w-full max-w-[360px] space-y-2.5 text-[#FFFAF3] sm:max-w-[410px] sm:space-y-3">
                  {!worldConfig.hideHeroText && (
                    <>
                      <div className="flex items-center justify-between gap-2 drop-shadow-[0_2px_10px_rgba(0,0,0,0.72)] sm:gap-2.5">
                        <div className="flex min-w-0 items-center gap-2">
                          <svg width="20" height="18" viewBox="0 0 46 42" fill="none" className="shrink-0 text-[#CEE49F] sm:h-5 sm:w-[22px]">
                            <path
                              d="M4 34C18 28 28 18 38 6"
                              stroke="currentColor"
                              strokeWidth="2.2"
                              strokeLinecap="round"
                            />
                            <path
                              d="M31 7L39 5L38 14"
                              stroke="currentColor"
                              strokeWidth="2.2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                          <p className="truncate font-sans text-[11px] font-medium leading-tight text-[#FFFAF3] sm:text-[13px]">
                            Designing from Bengaluru · UI/UX &amp; 3D
                          </p>
                        </div>
                        <span
                          ref={skyClockRef}
                          className="shrink-0 rounded-full border border-white/25 bg-black/60 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#CEE49F] md:bg-black/35 md:backdrop-blur-md"
                        >
                          10:30
                        </span>
                      </div>

                      <div className="w-full">
                        <div className="grid grid-cols-4 gap-1 sm:gap-2">
                          {(
                            [
                              { id: "auto", label: "Auto", icon: Sparkles },
                              { id: "day", label: "Day", icon: Sun },
                              { id: "sunset", label: "Sunset", icon: Sunrise },
                              { id: "night", label: "Night", icon: Moon },
                            ] as const
                          ).map(({ id, label, icon: Icon }) => {
                            const active = sky === id && worldConfig.timeMode === "auto";
                            return (
                              <button
                                key={id}
                                onClick={() => {
                                  playMicroClick(id === "day" ? 760 : id === "sunset" ? 640 : 580);
                                  setSky(id);
                                  setWorldConfig((prev) => ({ ...prev, timeMode: "auto" }));
                                }}
                                className={`group flex flex-row items-center justify-center gap-1 rounded-full border px-1.5 py-1 outline-none transition sm:flex-col sm:border-0 sm:bg-transparent sm:p-0 sm:py-1 sm:gap-1.5 ${
                                  active
                                    ? "border-[#CEE49F] bg-[#CEE49F]/20 text-[#FFFAF3] sm:bg-transparent"
                                    : "border-white/20 bg-black/25 text-[#FFFAF3]/75 hover:text-[#FFFAF3] sm:bg-transparent"
                                }`}
                              >
                                <span
                                  className={`flex h-4 w-4 items-center justify-center rounded-full transition sm:h-8 sm:w-8 sm:border ${
                                    active
                                      ? "text-[#CEE49F] sm:border-[#CEE49F] sm:bg-[#CEE49F]/20 sm:shadow-[0_0_16px_rgba(206,228,159,0.35)]"
                                      : "sm:border-white/25 sm:bg-black/20 sm:backdrop-blur-sm sm:group-hover:border-white/55"
                                  }`}
                                >
                                  <Icon className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                                </span>
                                <span className="font-mono text-[9px] font-bold uppercase tracking-wider drop-shadow-[0_1px_6px_rgba(0,0,0,0.75)] sm:text-[10px]">
                                  {label}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                        <div className="relative mt-1 h-[1.5px] w-full rounded-full bg-white/30 sm:mt-2">
                          <span
                            ref={skyTrackDotRef}
                            className="absolute -top-[3px] h-2 w-2 -translate-x-1/2 rounded-full bg-[#CEE49F] shadow-[0_0_10px_#CEE49F]"
                            style={{ left: "37.5%" }}
                          />
                        </div>
                      </div>
                    </>
                  )}

                  {/* Clean Minimal Atmosphere, Sight Sky & Hide UI Pills (no heavy card container) */}
                  <HeroWorldControls
                    config={worldConfig}
                    onChange={setWorldConfig}
                    isLightInk={isLightSky}
                    compactDock
                  />
                </div>
              </div>

              {/* Right Unboxed Editorial Value Pitch & CTAs (Matches Reference Layout) */}
              <div
                className={`sm:col-span-6 sm:flex sm:justify-end transition-opacity duration-500 ${
                  worldConfig.hideHeroText || worldConfig.cornerGaze
                    ? "pointer-events-none opacity-0"
                    : "opacity-100"
                }`}
              >
                <div className="max-w-sm text-left text-[#FFFAF3] sm:text-right">
                  <div className="mb-2 rounded-xl border border-white/15 bg-black/65 px-3 py-2 sm:mb-0 sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0">
                    <span className="mb-0.5 block font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-[#CEE49F] sm:hidden">
                      About Me
                    </span>
                    <p className="text-[11px] font-medium leading-snug text-[#FFFAF3]/95 drop-shadow-[0_2px_12px_rgba(0,0,0,0.78)] sm:text-[15px] sm:leading-relaxed">
                      {PROFILE.recruiterPitch}
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-2 sm:mt-3.5 sm:flex sm:flex-wrap sm:justify-end sm:gap-2.5">
                    <MagneticPill>
                      <a
                        href="#work"
                        onClick={() => playMicroClick()}
                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#DDE4C3] px-3.5 py-2 font-sans text-xs font-semibold text-[#18181B] shadow-lg transition hover:brightness-95 sm:w-auto sm:px-4"
                      >
                        <span>Selected Work</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    </MagneticPill>
                    <MagneticPill>
                      <button
                        onClick={() => {
                          playMicroClick();
                          onOpenAssistant();
                        }}
                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-white/25 bg-[#18181B]/92 px-3.5 py-2 font-sans text-xs font-semibold text-[#FFFAF3] shadow-lg transition hover:bg-[#18181B] sm:w-auto sm:px-4 md:bg-[#18181B]/80 md:backdrop-blur-md"
                      >
                        <MessageSquare className="h-3.5 w-3.5 text-[#CEE49F]" />
                        <span>Ask AI / Hire</span>
                      </button>
                    </MagneticPill>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          ACT 2: VALUE PROP & METRICS (Sticky 195vh Pure White, Unboxed Editorial -> Visible Jump!)
      ===================================================================== */}
      <section
        id="why-custom"
        className="relative z-10 h-[135vh] text-[#171717] lg:h-[195vh]"
      >
        <div className="sticky top-0 flex h-[100dvh] items-end px-4 pt-16 pb-4 lg:items-center lg:px-10 lg:py-20">
          <div className="mx-auto grid w-full max-w-7xl items-center gap-3 lg:grid-cols-12 lg:gap-10">
          {/* Open upper mobile stage / left desktop column for 3/4 Studio Desk + Sakthi + Panda */}
          <div className="pointer-events-none h-[34dvh] lg:col-span-6 lg:block lg:h-auto lg:min-h-[420px]" />

          {/* Clean Frosted Mobile -> Unboxed Desktop White Editorial Proof */}
          <div className="min-w-0 space-y-3 rounded-3xl border border-black/10 bg-white/95 p-3.5 sm:space-y-6 sm:p-5 lg:col-span-6 lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0">
            <div>
              <h2 className="text-3xl font-semibold leading-[1.02] tracking-[-0.03em] sm:text-5xl lg:text-6xl">
                Get Understood.
                <br />
                Get Used.{" "}
                <span className="font-serif font-normal italic underline decoration-[#DDE4C3] decoration-4 underline-offset-4">
                  Get Results.
                </span>
              </h2>
            </div>

            <div className="border-t border-black/10 pt-3 sm:pt-6">
              <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-wider text-[#8D8A84] sm:text-xs sm:tracking-widest">
                <span className="truncate">OUTCOMES · {currentStory.badge}</span>
                <span className="shrink-0 whitespace-nowrap font-bold text-[#171717]">
                  {currentStory.code} / 0{IMPACT_STORIES.length}
                </span>
              </div>

              <div className="mt-2 text-xl font-bold tracking-tight sm:mt-4 sm:text-3xl">
                {currentStory.metric}
              </div>
              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#171717]/80 sm:mt-2 sm:line-clamp-none sm:text-base">
                &ldquo;{currentStory.quote}&rdquo;
              </p>

              <div className="mt-3 flex items-center justify-between sm:mt-5">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      playMicroClick(560);
                      setStoryIdx((i) => (i - 1 + IMPACT_STORIES.length) % IMPACT_STORIES.length);
                    }}
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-black/20 transition hover:bg-[#171717] hover:text-white sm:h-9 sm:w-9"
                    aria-label="Previous outcome"
                  >
                    <ArrowLeft className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  </button>
                  <button
                    onClick={() => {
                      playMicroClick(680);
                      setStoryIdx((i) => (i + 1) % IMPACT_STORIES.length);
                    }}
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-black/20 transition hover:bg-[#171717] hover:text-white sm:h-9 sm:w-9"
                    aria-label="Next outcome"
                  >
                    <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  </button>
                </div>
                <button
                  onClick={onOpenResume}
                  className="font-mono text-[11px] font-bold underline decoration-[#DDE4C3] decoration-2 underline-offset-4 sm:text-xs"
                >
                  Verify in Resume PDF ↗
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 border-t border-black/10 pt-3 sm:grid-cols-4 sm:gap-4 sm:pt-6">
              {HERO_IMPACT_METRICS.map((m) => (
                <div
                  key={m.label}
                  className="rounded-xl border border-black/5 bg-[#FAF8F4] px-3 py-2 sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0"
                >
                  <div className="text-lg font-bold tracking-tight sm:text-2xl">
                    <ScrambleMetric value={m.value} />
                  </div>
                  <div className="font-mono text-[9px] font-bold uppercase text-[#8D8A84] sm:text-[10px]">
                    {m.label}
                  </div>
                </div>
              ))}
            </div>
            <div>
              <Link
                href="/education"
                onClick={() => playMicroClick()}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-current/25 bg-white/85 px-4 py-2.5 font-mono text-[11px] font-bold transition hover:bg-[#171717] hover:text-[#CEE49F] sm:w-auto sm:py-2 md:bg-white/40 md:backdrop-blur-md"
              >
                <span>Open Full Credentials Vault ↗</span>
              </Link>
            </div>
          </div>
        </div>
        </div>
      </section>

      {/* =====================================================================
          ACT 3: DESIGNER INTRO (Sticky 195vh Pure White, Giant Typography Behind Standing Sakthi -> Visible Jump!)
      ===================================================================== */}
      <section
        id="services-intro"
        className="relative z-10 h-[130vh] text-[#171717] lg:h-[195vh]"
      >
        <div className="sticky top-0 flex h-[100dvh] flex-col justify-between px-4 pt-20 pb-6 sm:px-10 sm:pt-24 sm:pb-10">
        <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col justify-between">
          <div className="grid items-start gap-4 lg:grid-cols-12 lg:gap-8">
            <div className="lg:col-span-4">
              <p className="text-xs leading-relaxed text-[#171717]/80 sm:text-sm">
                I focus on one outcome: your product actually works for the people using it. Not just aesthetic Figma frames—systems that reduce errors, elevate accessibility, and ship cleanly to production.
              </p>
            </div>
            <div className="hidden lg:col-span-4 lg:block" />
            <div className="lg:col-span-4 lg:text-right">
              <ul className="space-y-1 text-xs font-medium text-[#171717]/85 sm:space-y-1.5 sm:text-sm">
                <li>User research that cuts rework</li>
                <li>Tokenized Figma design systems</li>
                <li>WCAG 2.1 AA accessible interfaces</li>
                <li>HTML5 / CSS3 / JS &amp; Framer shipping</li>
              </ul>
            </div>
          </div>

          {/* Giant Display Title positioned neatly above standing Sakthi on mobile, centered behind on desktop */}
          <div className="pointer-events-none mt-3 mb-auto py-2 text-center sm:my-auto sm:py-6">
            <h2 className="text-[40px] font-semibold leading-[0.9] tracking-[-0.045em] text-[#171717]/90 sm:text-8xl lg:text-[120px]">
              Product{" "}
              <span className="font-serif font-normal italic">Designer.</span>
            </h2>
          </div>

          <div className="flex flex-col items-center gap-2 border-t border-black/10 pt-3 font-mono text-[10px] font-bold tracking-widest text-[#171717]/75 sm:flex-row sm:flex-wrap sm:justify-between sm:gap-4 sm:pt-4 sm:text-[11px]">
            <span>UI/UX DESIGNER · BENGALURU</span>
            <Link
              href="/services"
              onClick={() => playMicroClick()}
              className="rounded-full border border-black/20 bg-white px-4 py-1.5 text-[10px] text-[#171717] transition hover:bg-[#CEE49F]"
            >
              All Services ↗
            </Link>
            <span>OPEN FOR PRODUCT TEAMS</span>
          </div>
        </div>
        </div>
      </section>

      {/* =====================================================================
          ACT 4: SELECTED WORK — 3D ORBIT RING CENTERED AROUND SAKTHI
      ===================================================================== */}
      <section
        id="work"
        ref={workSecRef}
        className="relative z-10 h-[135vh] text-[#171717] lg:h-[210vh]"
      >
        <div className="sticky top-0 flex h-[100dvh] flex-col justify-between overflow-hidden px-4 pt-20 pb-6 sm:px-10 sm:pt-24 sm:pb-10">
          <div className="relative z-30 mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-2 sm:items-end sm:gap-3">
            <h2 className="text-3xl font-semibold tracking-[-0.035em] sm:text-6xl">
              Selected Work.
            </h2>

            <div className="flex items-center gap-2">
              <Link
                href="/work"
                onClick={() => playMicroClick()}
                className="inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-full bg-[#CEE49F] px-3.5 py-2 font-mono text-[10px] font-bold text-[#0F0F0F] shadow-sm transition hover:brightness-95 sm:px-4 sm:text-[11px]"
              >
                <Grid className="h-3.5 w-3.5" />
                <span>See all {PROJECTS.length} works ↗</span>
              </Link>
            </div>
          </div>

            {/* 3D Orbital Cards Ring Centered Dead-On Viewport Center Around Sakthi (4 spaced cards on mobile, 6 on tablet/desktop) */}
            <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center perspective-[1200px]">
              {(viewportW < 640 ? FEATURED_ORBIT.slice(0, 4) : FEATURED_ORBIT).map((proj, i, orbitList) => {
                const theta =
                  (i / orbitList.length) * Math.PI * 2 +
                  scrollOrbitAngle +
                  orbitOffset * ((Math.PI * 2) / orbitList.length);
                const isMobOrbit = viewportW < 640;
                const radiusX = isMobOrbit ? Math.max(100, Math.min(viewportW * 0.29, 136)) : viewportW < 1024 ? 260 : 460;
                const radiusZ = isMobOrbit ? 120 : 240;
                const radiusY = isMobOrbit ? 24 : 76;
                const x = Number((Math.sin(theta) * radiusX).toFixed(1));
                const z = Math.cos(theta) * radiusZ;
                const y = Number((Math.cos(theta) * radiusY + (isMobOrbit ? 64 : 18)).toFixed(1));
                const depthNorm = (z + radiusZ) / (2 * radiusZ); // 0 back .. 1 front
                const scale = Number((0.56 + depthNorm * 0.3).toFixed(3));
                const rotY = Number((-Math.sin(theta) * 18).toFixed(2));
                const opacity = Number((0.42 + depthNorm * 0.58).toFixed(3));
                const zIndex = Math.round(depthNorm * 30) + 10;

                return (
                  <div
                    key={proj.id}
                    onClick={() => {
                      playMicroClick();
                      setOrbitPullCount((c) => c + 1);
                      onSelectProject(proj);
                    }}
                    style={{
                      transform: `translate3d(${x}px, ${y}px, 0px) scale(${scale}) rotateY(${rotY}deg)`,
                      opacity,
                      zIndex,
                    }}
                    className="pointer-events-auto group absolute w-40 cursor-pointer overflow-hidden rounded-2xl border border-black/15 bg-white shadow-2xl transition-shadow hover:border-black sm:w-60 md:w-68"
                  >
                    <div className="relative aspect-[16/10] overflow-hidden bg-black">
                      <img
                        src={proj.image}
                        alt={proj.title}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                      <span className="absolute bottom-1.5 right-1.5 max-w-[calc(100%-12px)] truncate rounded-full bg-[#DDE4C3] px-2 py-0.5 font-mono text-[8.5px] font-bold text-[#0F0F0F] shadow-sm sm:bottom-2 sm:right-2 sm:max-w-[calc(100%-16px)] sm:px-2.5 sm:text-[10px]">
                        {proj.headlineMetric}
                      </span>
                    </div>
                    <div className="p-3.5">
                      <div className="font-mono text-[10px] text-[#8D8A84]">
                        {proj.code} · {proj.year}
                      </div>
                      <div className="truncate text-sm font-bold">{proj.title}</div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="relative z-30 mx-auto mt-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-4">
              <p className="max-w-md text-xs leading-relaxed text-[#171717]/75 sm:text-sm">
                Real products for real users—designed in Figma, validated through user interviews &amp; testing, and shipped cleanly.
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    playMicroClick(560);
                    setOrbitOffset((o) => o - 1);
                    setOrbitPullCount((c) => c + 1);
                  }}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-black/20 bg-white hover:bg-[#171717] hover:text-white"
                  aria-label="Pull previous card"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <button
                  onClick={() => {
                    playMicroClick(680);
                    setOrbitOffset((o) => o + 1);
                    setOrbitPullCount((c) => c + 1);
                  }}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-black/20 bg-white hover:bg-[#171717] hover:text-white"
                  aria-label="Pull next card"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
      </section>

      {/* =====================================================================
          ACT 5: STICKY MACBOOK PORTAL ZOOM (185vh: Opens -> 3D Screen Fills Viewport Into #experience)
      ===================================================================== */}
      <section
        id="laptop-portal"
        ref={laptopSecRef}
        className="relative z-10 h-[145vh] text-[#171717] lg:h-[235vh]"
      >
        <div className="sticky top-0 flex h-[100dvh] flex-col justify-between overflow-hidden px-5 pt-20 pb-8 text-center sm:px-10 sm:pt-24 sm:pb-10">
          <div ref={laptopHeadRef} className="relative z-10 mx-auto max-w-2xl will-change-[transform,opacity]">
            <h2 className="text-3xl font-semibold leading-tight tracking-tight sm:text-5xl">
              Your product, built to earn trust.
              <br />
              <span className="font-serif font-normal italic">
                Open it up and see the production proof.
              </span>
            </h2>
          </div>

          <div className="relative z-10 mx-auto font-mono text-xs uppercase tracking-widest opacity-0">
            SCROLL TO ENTER WORKSPACE ↓
          </div>
        </div>
      </section>

      {/* =====================================================================
          ACT 6: INSIDE THE LAPTOP — DARK AURORA EXPERIENCE & MARQUEE WALK ("Oops!")
      ===================================================================== */}
      <section
        id="experience"
        ref={expSecRef}
        className="relative z-10 -mt-[100vh] px-4 pt-16 pb-12 text-[#FFFAF3] will-change-[transform,opacity] sm:px-10 sm:pt-24 sm:pb-24"
        style={{ opacity: 0, pointerEvents: "none" }}
      >
        <div className="mx-auto max-w-7xl space-y-12 sm:space-y-20">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <div className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#CEE49F]">
                BUILT IN PRODUCTION
              </div>
              <h2 className="mt-2 text-4xl font-semibold tracking-[-0.03em] sm:text-6xl">
                In Good Company.
              </h2>
            </div>
            <button
              onClick={onOpenResume}
              className="inline-flex items-center gap-2 rounded-full bg-[#CEE49F] px-5 py-2.5 font-mono text-xs font-bold text-[#0B0B0B]"
            >
              <FileText className="h-3.5 w-3.5" />
              <span>Open Resume PDF</span>
            </button>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {EXPERIENCE.map((exp) => (
              <SpotlightCard
                key={exp.id}
                spotColor="rgba(206, 228, 159, 0.14)"
                className="rounded-3xl border border-white/15 bg-[#0C0F14]/92 p-7 md:bg-black/45 md:backdrop-blur-xl"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-[#CEE49F]/20 px-3 py-1 font-mono text-[11px] font-bold text-[#CEE49F]">
                    {exp.period}
                  </span>
                  <span className="font-mono text-xs text-white/60">
                    {exp.location} · {exp.team}
                  </span>
                </div>
                <h3 className="mt-4 text-2xl font-bold">{exp.role}</h3>
                <div className="text-sm font-medium text-white/70">{exp.company}</div>
                <ul className="mt-5 space-y-3">
                  {exp.highlights.map((h, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm text-white/85">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#CEE49F]" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-5 grid grid-cols-2 gap-1.5 border-t border-white/10 pt-4 sm:flex sm:flex-wrap">
                  {exp.stack.map((s) => (
                    <span
                      key={s}
                      className="flex items-center justify-center rounded-full border border-white/15 bg-black/40 px-2.5 py-1.5 text-center font-mono text-[10px] text-white/75 last:odd:col-span-2 sm:py-1 sm:last:odd:col-span-1"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </SpotlightCard>
            ))}
          </div>

          {/* Giant Marquee Stage where Sakthi walks and playfully stumbles ("Oops!") */}
          <div className="relative py-20">
            <div className="overflow-hidden border-y border-white/15 py-6">
              <div className="animate-marquee gap-12 text-4xl font-light tracking-tight text-white/85 sm:text-6xl">
                <span>59 SAAS MODULES</span>
                <span>·</span>
                <span>8 B2B CLIENTS</span>
                <span>·</span>
                <span>45,403 BUS STOPS</span>
                <span>·</span>
                <span>LIGHTHOUSE 97</span>
                <span>·</span>
                <span>59 SAAS MODULES</span>
                <span>·</span>
                <span>8 B2B CLIENTS</span>
              </div>
            </div>

            <div
              ref={oopsRef}
              className="pointer-events-none mt-8 flex justify-center opacity-0 transition-opacity duration-300"
            >
              <span className="rounded-full border border-[#CEE49F]/40 bg-[#0B0F17]/75 px-5 py-1.5 font-serif text-3xl italic text-[#CEE49F] shadow-xl backdrop-blur-sm">
                Oops!
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          ACT 7: SKY RETURNS — SAKTHI CLIMBING & POINTING ON ROCK + SKILLS STACK
      ===================================================================== */}
      <section
        id="skills-rock"
        className={`relative z-10 h-[125vh] lg:h-[185vh] ${heroInk}`}
      >
        <div className="sticky top-0 flex h-[100dvh] items-end px-4 pt-16 pb-4 lg:items-center lg:px-10 lg:pt-24 lg:pb-12">
        <div className="mx-auto grid w-full max-w-7xl items-center gap-3 lg:grid-cols-12 lg:gap-12">
          {/* Open upper mobile stage / left desktop column for 3D Sakthi climbing & kneeling cleanly on boulder */}
          <div className="pointer-events-none h-[30dvh] lg:col-span-5 lg:block lg:h-auto lg:min-h-[420px]" />

          <div className="min-w-0 space-y-3 sm:space-y-8 lg:col-span-7 lg:pl-4">
            <div>
              <div className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] opacity-65 sm:text-[11px]">
                Design Systems · Code · Research
              </div>
              <h2 className="mt-1 text-2xl font-semibold tracking-[-0.03em] sm:mt-2 sm:text-6xl">
                Skills &amp; Craft{" "}
                <span className="font-serif font-normal italic">Stack.</span>
              </h2>
            </div>

            {/* Mobile Tabbed View so 3 skill groups never overflow 100vh on 375px screens */}
            <div className="space-y-3 sm:hidden">
              <div className="grid grid-cols-3 gap-1.5">
                {SKILL_GROUPS.map((grp, idx) => (
                  <button
                    key={grp.id}
                    type="button"
                    onClick={() => {
                      playMicroClick(620 + idx * 40);
                      setMobileSkillIdx(idx);
                    }}
                    className={`whitespace-nowrap rounded-full px-2 py-1.5 text-center font-mono text-[10px] font-bold transition ${
                      mobileSkillIdx === idx
                        ? isWarmDayOrSunset
                          ? "bg-[#18181B] text-[#FAF8F4]"
                          : "bg-[#CEE49F] text-[#0B0B0B]"
                        : "border border-current/20 bg-white/15"
                    }`}
                  >
                    {idx === 2 ? "Tools & AI" : grp.title.split("&")[0].trim()}
                  </button>
                ))}
              </div>
              {(() => {
                const grp = SKILL_GROUPS[mobileSkillIdx] ?? SKILL_GROUPS[0];
                return (
                  <div className={`rounded-3xl border p-4 ${skyGlassCard}`}>
                    <h3 className="text-sm font-bold">{grp.title}</h3>
                    <ul className="mt-2.5 space-y-2 text-xs leading-snug opacity-90">
                      {grp.items.map((it) => (
                        <li key={it.name}>
                          <div className="font-semibold">{it.name}</div>
                          <div className="font-mono text-[10px] opacity-75">{it.proof}</div>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })()}
            </div>

            <div className="hidden gap-5 sm:grid sm:grid-cols-3">
              {SKILL_GROUPS.map((grp) => (
                <div
                  key={grp.id}
                  className={`rounded-3xl border p-5 ${skyGlassCard}`}
                >
                  <h3 className="text-base font-bold">{grp.title}</h3>
                  <ul className="mt-3 space-y-2.5 text-xs leading-relaxed opacity-90">
                    {grp.items.map((it) => (
                      <li key={it.name}>
                        <div className="font-semibold">{it.name}</div>
                        <div className="font-mono text-[10px] opacity-75">{it.proof}</div>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <div>
              <Link
                href="/education"
                onClick={() => playMicroClick()}
                className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 font-mono text-[11px] font-bold transition ${skyPillBtn}`}
              >
                <span>Open Full Credentials Vault ↗</span>
              </Link>
            </div>
          </div>
        </div>
        </div>
      </section>

      {/* =====================================================================
          ACT 8: DEDICATED EDUCATION & CERTIFICATIONS SECTION (WAVE_PRESENT ON LEFT)
      ===================================================================== */}
      <section
        id="education-certs"
        className={`relative z-10 overflow-hidden px-4 pt-10 pb-10 sm:px-10 sm:pt-24 sm:pb-20 lg:min-h-screen ${heroInk}`}
      >
        <div className="mx-auto grid w-full max-w-7xl items-start gap-4 lg:grid-cols-12 lg:gap-10">
          {/* Open borderless floating 3D Sakthi stage on mobile/tablet (no container card), desktop uses background WebGL stage */}
          <div className="min-w-0 w-full lg:col-span-5">
            <div className="h-[225px] w-full sm:h-[270px] lg:hidden">
              <SakthiPoseCanvas
                pose="educate"
                className="h-full w-full"
                scale={1.22}
                cameraZ={4.0}
                offsetY={-1.02}
              />
            </div>
            <div className="hidden min-h-[440px] lg:block" />
          </div>

          <div className="min-w-0 space-y-7 lg:col-span-7">
            <div>
              <div className="inline-flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.22em] opacity-70">
                <GraduationCap className="h-4 w-4" />
                <span>Academics &amp; Verified Credentials</span>
              </div>
              <h2 className="mt-2 text-4xl font-semibold tracking-[-0.03em] sm:text-6xl">
                Education &amp;{" "}
                <span className="font-serif font-normal italic">Certifications.</span>
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed opacity-80">
                Grounded in Computer Science engineering and strengthened by continuous UX, accessibility, and frontend certifications as new milestones are added.
              </p>
            </div>

            {/* Featured Degree Card */}
            {EDUCATION.map((ed) => (
              <div
                key={ed.institution}
                className={`rounded-3xl border p-6 ${skyGlassCard}`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-[#171717] px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-[#CEE49F]">
                    UNDERGRADUATE DEGREE · {ed.period}
                  </span>
                  <span className="font-mono text-xs font-bold opacity-85">
                    {ed.score}
                  </span>
                </div>
                <h3 className="mt-3 text-xl font-bold sm:text-2xl">{ed.degree}</h3>
                <div className="mt-1 text-sm font-medium opacity-80">
                  {ed.institution} · {ed.location}
                </div>
              </div>
            ))}

            {/* Inclined Half-Circle Certifications Showcase (wheel / drag / click + lightbox) */}
            <CertificationArcShowcase
              variant="compact"
              theme="sky"
              glassCardClass={skyGlassCard}
            />
            <div>
              <Link
                href="/education"
                onClick={() => playMicroClick()}
                className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 font-mono text-[11px] font-bold transition ${skyPillBtn}`}
              >
                <span>Open Full Credentials Vault ↗</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          ACT 9: CREATIVE CONNECTIONS + INTERACTIVE DANCE STAGE
      ===================================================================== */}
      <section
        id="connections-hub"
        className={`relative z-10 overflow-hidden px-4 pt-10 pb-12 sm:px-10 sm:pt-24 sm:pb-20 lg:min-h-screen ${heroInk}`}
      >
        <div className="pointer-events-none absolute right-2 top-1/2 hidden -translate-y-1/2 select-none text-[130px] font-black tracking-tighter opacity-[0.06] lg:block xl:text-[180px]">
          SAKTHI
        </div>
        <div className="mx-auto grid w-full max-w-7xl items-start gap-4 lg:grid-cols-12 lg:gap-10">
          {/* Open borderless floating 3D Sakthi stage on mobile/tablet (order-1 mobile -> order-2 right desktop) */}
          <div className="order-1 min-w-0 w-full lg:order-2 lg:col-span-5">
            <div className="h-[225px] w-full sm:h-[270px] lg:hidden">
              <SakthiPoseCanvas
                pose={`dance_${danceStyle}` as AvatarPose}
                className="h-full w-full"
                scale={1.22}
                cameraZ={4.0}
                offsetY={-1.02}
              />
            </div>
            <div className="hidden min-h-[440px] lg:block" />
          </div>

          <div className="order-2 min-w-0 space-y-6 lg:order-1 lg:col-span-7">
            <div>
              <div className="font-mono text-[11px] font-bold uppercase tracking-[0.22em] opacity-70">
                Ecosystem · Dance / Vibe Switcher · Live Work
              </div>
              <h2 className="mt-2 text-4xl font-semibold tracking-[-0.03em] sm:text-6xl">
                Connected{" "}
                <span className="font-serif font-normal italic">Platforms.</span>
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed opacity-80">
                Explore live client launches, full Behance visual case decks, Dribbble shots, Medium essays—or pick a vibe below for Sakthi on stage.
              </p>
            </div>

            {/* Interactive Vibe / Dance Picker driving 3D Sakthi's live animation */}
            <div className={`flex flex-col gap-2.5 rounded-2xl border p-3.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-2 sm:p-3 ${skyGlassCard}`}>
              <span className="font-mono text-[10px] font-bold uppercase tracking-widest opacity-75 sm:px-2">
                STAGE VIBE
              </span>
              <div className="grid grid-cols-3 gap-1.5 sm:flex sm:flex-wrap sm:gap-2">
              {(
                [
                  { id: "hiphop", label: "Hip Hop" },
                  { id: "samba", label: "Samba" },
                  { id: "running", label: "Running Man" },
                  { id: "wave", label: "Wave" },
                  { id: "freeze", label: "1990 Spin" },
                  { id: "guitar", label: "Guitar" },
                ] as const
              ).map((v) => (
                <button
                  key={v.id}
                  onClick={() => {
                    playMicroClick(660);
                    setDanceStyle(v.id);
                  }}
                  className={`truncate rounded-full px-2.5 py-1.5 text-center font-sans text-[11px] font-medium transition sm:px-3 sm:py-1 sm:text-xs ${
                    danceStyle === v.id
                      ? isWarmDayOrSunset
                        ? "bg-[#18181B] text-[#FAF8F4]"
                        : "bg-[#DDE4C3] text-[#18181B]"
                      : isWarmDayOrSunset
                      ? "border border-black/10 bg-white text-[#18181B] hover:bg-[#DDE4C3]/60"
                      : "border border-white/15 bg-white/10 text-[#F4F1EA] hover:bg-white/20"
                  }`}
                >
                  {v.label}
                </button>
              ))}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {PROFILE.connections.map((conn, idx) => (
                <a
                  key={conn.id}
                  href={conn.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => playMicroClick()}
                  className={`group flex flex-col justify-between rounded-2xl border p-5 transition duration-200 hover:-translate-y-1 hover:bg-[#171717] hover:text-[#FFFAF3] hover:shadow-xl ${skyGlassCard}`}
                >
                  <div>
                    <div className="flex items-center justify-between font-mono text-[10px] font-bold uppercase tracking-widest opacity-70 group-hover:text-[#CEE49F] group-hover:opacity-100">
                      <span>0{idx + 1}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </div>
                    <h3 className="mt-2.5 text-lg font-bold">{conn.label}</h3>
                    <div className="mt-0.5 font-mono text-[11px] opacity-75 group-hover:opacity-85">
                      {conn.handle}
                    </div>
                  </div>
                  <p className="mt-3 text-xs leading-relaxed opacity-85 group-hover:opacity-95">
                    {conn.blurb}
                  </p>
                </a>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1 sm:flex sm:flex-wrap sm:items-center sm:gap-3">
              <button
                onClick={() => {
                  playMicroClick();
                  navigator.clipboard?.writeText(PROFILE.email);
                  setCopiedEmail(true);
                  setTimeout(() => setCopiedEmail(false), 2200);
                }}
                className="col-span-2 inline-flex max-w-full items-center justify-center gap-2 rounded-full bg-[#171717] px-4 py-2.5 font-mono text-[11px] font-bold text-[#CEE49F] shadow-sm transition hover:scale-[1.02] sm:col-span-1 sm:px-5 sm:text-xs"
              >
                <Copy className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{copiedEmail ? "Email Copied!" : `Copy ${PROFILE.email}`}</span>
              </button>
              <button
                onClick={() => {
                  playMicroClick();
                  onOpenResume();
                }}
                className={`inline-flex items-center justify-center gap-1.5 rounded-full border px-3.5 py-2.5 font-mono text-[11px] font-bold transition sm:gap-2 sm:px-5 sm:text-xs ${skyPillBtn}`}
              >
                <FileText className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">Resume PDF</span>
              </button>
              <Link
                href="/playground"
                onClick={() => playMicroClick()}
                className={`inline-flex items-center justify-center gap-1.5 rounded-full border px-3.5 py-2.5 font-mono text-[11px] font-bold transition sm:px-5 sm:text-xs ${skyPillBtn}`}
              >
                <span className="truncate">Dance Stage ↗</span>
              </Link>
            </div>
          </div>

          {/* Removed duplicate trailing desktop spacer; handled cleanly via order-1/order-2 column above */}
        </div>
      </section>

      {/* =====================================================================
          ACT 10: STICKY WHITEBOARD PLANNING SECTION (195vh Pure White: Jumping_Down -> Board_Planning -> Deep Whiteboard Zoom!)
      ===================================================================== */}
      <section
        id="craft"
        ref={craftSecRef}
        className="relative z-10 h-[145vh] text-[#171717] lg:h-[235vh]"
      >
        <div
          ref={craftHeadRef}
          className="sticky top-0 flex h-[100dvh] flex-col justify-between px-4 pt-16 pb-4 will-change-[transform,opacity] sm:px-10 sm:pt-24 sm:pb-8"
        >
          <div className="mx-auto grid w-full max-w-7xl items-start gap-3 md:grid-cols-2 md:gap-6">
            <h2 className="text-3xl font-semibold leading-[0.94] tracking-[-0.04em] sm:text-6xl">
              Where Empathy
            </h2>
            <h2 className="text-3xl font-semibold leading-[0.94] tracking-[-0.04em] md:text-right sm:text-6xl">
              <span className="font-serif font-normal italic">Meets Strategy.</span>
            </h2>
          </div>

          <div className="mx-auto w-full max-w-7xl">
            <p className="max-w-xs rounded-2xl border border-black/10 bg-white/95 px-3.5 py-2.5 text-xs leading-snug text-[#171717]/85 lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0 lg:text-sm lg:leading-relaxed lg:text-[#171717]/80">
              I map user flows and architecture by hand on the studio whiteboard first, validate mental models with real people, then build WCAG AA Figma systems and ship production code.
            </p>
          </div>
        </div>
      </section>

      {/* =====================================================================
          ACT 11: INTERACTIVE WHITEBOARD SYSTEM FLOWCHART BOARD (Pure White, Seamless Portal Handoff!)
      ===================================================================== */}
      <section
        id="process"
        ref={procSecRef}
        className="relative z-10 -mt-[100vh] px-5 py-24 text-[#171717] will-change-[transform,opacity] sm:px-10"
        style={{ opacity: 0, pointerEvents: "none" }}
      >
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-[#8D8A84]">
                WHITEBOARD ARCHITECTURE DIAGRAM · 4 CONNECTED STAGES
              </div>
              <h2 className="mt-1 text-4xl font-semibold tracking-tight sm:text-6xl">
                How I Design &amp; Ship
              </h2>
            </div>
            <div className="rounded-full border border-black/15 bg-[#FAF8F4] px-4 py-1.5 font-mono text-[11px] font-bold">
              STAGE {currentProcess.step} ACTIVE
            </div>
          </div>

          <div className="mt-10 grid items-center gap-10 lg:grid-cols-12">
            {/* Interactive Multi-Stage Connected Flowchart Diagram */}
            <div className="min-w-0 overflow-hidden rounded-3xl border-2 border-[#171717]/15 bg-[#FAF8F4] p-4 shadow-sm sm:p-6 lg:col-span-7">
              <div className="flex items-center justify-between font-mono text-[10px] font-bold uppercase tracking-widest text-[#8D8A84]">
                <span>LIVE SYSTEM BLUEPRINT · CLICK ANY NODE</span>
                <span className="text-[#171717]">{currentProcess.title.toUpperCase()}</span>
              </div>

              <svg viewBox="0 0 640 310" className="mt-4 w-full" fill="none">
                <defs>
                  <pattern id="wbGrid" width="24" height="24" patternUnits="userSpaceOnUse">
                    <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#E5E0D6" strokeWidth="1" />
                  </pattern>
                </defs>
                <rect x="4" y="4" width="632" height="302" rx="18" fill="url(#wbGrid)" stroke="#171717" strokeWidth="2" />

                {/* Connecting Flow Arrows between Stage Nodes */}
                <path d="M 192 94 L 244 94" stroke="#171717" strokeWidth="2.5" strokeDasharray="5 4" />
                <polygon points="244,88 256,94 244,100" fill="#171717" />

                <path d="M 412 126 C 460 126, 460 198, 412 198" stroke="#171717" strokeWidth="2.5" />
                <polygon points="416,192 404,198 416,204" fill="#171717" />

                <path d="M 256 226 L 204 226" stroke="#171717" strokeWidth="2.5" strokeDasharray="5 4" />
                <polygon points="204,220 192,226 204,232" fill="#171717" />

                {/* Feedback Loopback Arrow */}
                <path d="M 48 186 C 18 186, 18 94, 48 94" stroke="#8D8A84" strokeWidth="1.8" strokeDasharray="4 4" />
                <text x="20" y="144" fontSize="9" fontWeight="700" fill="#8D8A84" transform="rotate(-90 20 144)">
                  ITERATE
                </text>

                {/* Stage Nodes 01 -> 02 -> 03 -> 04 */}
                {PROCESS_STEPS.map((st, i) => {
                  const coords = [
                    { x: 48, y: 46 },
                    { x: 258, y: 46 },
                    { x: 258, y: 176 },
                    { x: 48, y: 176 },
                  ][i];
                  const isActive = activeProcess === st.id;
                  return (
                    <g
                      key={st.id}
                      onClick={() => {
                        playMicroClick();
                        setActiveProcess(st.id);
                      }}
                      className="cursor-pointer"
                    >
                      <rect
                        x={coords.x}
                        y={coords.y}
                        width="144"
                        height="94"
                        rx="14"
                        fill={isActive ? "#CEE49F" : "#FFFFFF"}
                        stroke="#171717"
                        strokeWidth={isActive ? "3" : "1.8"}
                      />
                      <text
                        x={coords.x + 14}
                        y={coords.y + 24}
                        fontSize="10"
                        fontWeight="700"
                        fill={isActive ? "#0F0F0F" : "#8D8A84"}
                      >
                        STAGE {st.step} · {st.duration.toUpperCase()}
                      </text>
                      <text
                        x={coords.x + 14}
                        y={coords.y + 48}
                        fontSize="14"
                        fontWeight="800"
                        fill="#171717"
                      >
                        {st.title}
                      </text>
                      <text
                        x={coords.x + 14}
                        y={coords.y + 72}
                        fontSize="10"
                        fontWeight="600"
                        fill="#171717"
                        opacity="0.72"
                      >
                        {st.deliverables[0]}
                      </text>
                    </g>
                  );
                })}

                {/* Side Production Output Pillar */}
                <rect x="448" y="46" width="160" height="224" rx="16" fill="#171717" />
                <text x="466" y="76" fontSize="10" fontWeight="700" fill="#CEE49F">
                  PRODUCTION TARGET
                </text>
                <text x="466" y="108" fontSize="16" fontWeight="800" fill="#FFFFFF">
                  59+ SaaS
                </text>
                <text x="466" y="128" fontSize="13" fontWeight="500" fill="#FFFFFF" opacity="0.82">
                  Modules Shipped
                </text>
                <line x1="466" y1="148" x2="590" y2="148" stroke="#FFFFFF" strokeOpacity="0.18" />
                <text x="466" y="176" fontSize="11" fontWeight="700" fill="#CEE49F">
                  75% Error Drop
                </text>
                <text x="466" y="198" fontSize="11" fontWeight="700" fill="#FFFFFF">
                  WCAG AA · A11y 97
                </text>
                <text x="466" y="220" fontSize="11" fontWeight="700" fill="#FFFFFF" opacity="0.8">
                  35% Faster Flow
                </text>
                <rect x="466" y="236" width="124" height="20" rx="6" fill="#CEE49F" />
                <text x="478" y="250" fontSize="9.5" fontWeight="800" fill="#0F0F0F">
                  VERIFIED BY GA4
                </text>
              </svg>
            </div>

            <div className="min-w-0 space-y-5 lg:col-span-5 sm:space-y-6">
              <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                {PROCESS_STEPS.map((st) => (
                  <button
                    key={st.id}
                    onClick={() => {
                      playMicroClick();
                      setActiveProcess(st.id);
                    }}
                    className={`truncate rounded-full px-3 py-2 text-center font-mono text-[11px] font-bold transition sm:px-4 sm:text-xs ${
                      activeProcess === st.id
                        ? "bg-[#171717] text-[#CEE49F]"
                        : "border border-black/15 bg-white text-[#171717] hover:bg-[#DDE4C3]"
                    }`}
                  >
                    {st.step} · {st.title}
                  </button>
                ))}
              </div>

              <div className="rounded-3xl border border-black/10 bg-[#FAF8F4] p-5 sm:p-6">
                <div className="font-mono text-xs font-bold uppercase tracking-widest text-[#8D8A84]">
                  STAGE {currentProcess.step} · {currentProcess.duration}
                </div>
                <h3 className="mt-2 text-2xl font-bold sm:text-3xl">{currentProcess.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-[#171717]/80 sm:text-base">
                  {currentProcess.summary}
                </p>
                <div className="mt-5 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                  {currentProcess.deliverables.map((d) => (
                    <span
                      key={d}
                      className="truncate rounded-xl border border-black/10 bg-[#ECE6DC]/75 px-2.5 py-1.5 font-mono text-[10px] font-bold sm:px-3 sm:text-xs"
                    >
                      ◆ {d}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          ACT 12: HELLO PREAMBLE + SKY-FRAMED MATTE-BLACK FOOTER
      ===================================================================== */}
      <footer id="contact" className="relative z-10 overflow-hidden px-3.5 pt-10 pb-8 sm:px-10 sm:pt-20 sm:pb-10">
        {/* Friendly Waving Farewell Preamble Frame beside borderless 3D Sakthi */}
        <div className="mx-auto mb-8 grid max-w-7xl items-center gap-4 sm:mb-16 sm:gap-8 lg:grid-cols-12">
          <div className="min-w-0 w-full lg:col-span-5">
            <div className="h-[215px] w-full sm:h-[255px] lg:hidden">
              <SakthiPoseCanvas
                pose="farewell"
                className="h-full w-full"
                scale={1.22}
                cameraZ={4.0}
                offsetY={-1.02}
              />
            </div>
            <div className="hidden min-h-[260px] lg:block" />
          </div>
          <div className={`min-w-0 space-y-2.5 drop-shadow-[0_2px_10px_rgba(0,0,0,0.18)] lg:col-span-7 ${heroInk}`}>
            <div className="font-mono text-[10px] font-bold uppercase tracking-[0.24em] opacity-75 sm:text-[11px]">
              THANKS FOR STOPPING BY
            </div>
            <div className="text-5xl font-bold tracking-[-0.04em] sm:text-8xl">
              HELLO.
            </div>
            <p className="max-w-md text-xs leading-relaxed opacity-85 sm:text-sm">
              Let&apos;s build clear, fast, and human-centered interfaces together—ready to contribute immediately to your product or design engineering team.
            </p>
          </div>
        </div>

        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[1.6rem] bg-[#0C0C0D] px-5 py-10 text-[#FFFAF3] shadow-2xl sm:rounded-[2rem] sm:px-12 sm:py-14">
          <div className="pointer-events-none absolute -bottom-10 right-6 select-none text-[120px] font-bold leading-none text-white/[0.04] sm:text-[220px]">
            Hello
          </div>

          <div className="relative z-10 space-y-12">
            <div>
              <div className="inline-flex items-center gap-2.5">
                <SakthiLogo className="h-7 w-7" />
                <span className="font-sans text-xs font-medium text-[#DDE4C3]">
                  {holidayMode
                    ? "Happy Holidays from Bengaluru — ready for your product team"
                    : "Built in Bengaluru — ready for your product team"}
                </span>
              </div>
              <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-5xl">
                Hiring a Product / UI/UX Designer?
              </h2>
              <div className="mt-6 grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center sm:gap-3">
                <a
                  href={`mailto:${PROFILE.email}`}
                  className="col-span-2 rounded-full bg-[#CEE49F] px-5 py-3 text-center font-mono text-xs font-bold text-[#0B0B0B] transition hover:brightness-105 sm:col-span-1 sm:px-6"
                >
                  {PROFILE.email}
                </a>
                <button
                  onClick={onOpenResume}
                  className="inline-flex items-center justify-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-4 py-3 font-mono text-[11px] font-bold text-white transition hover:bg-white/15 sm:px-5 sm:text-xs"
                >
                  <FileText className="h-3.5 w-3.5 shrink-0" />
                  <span>Resume PDF</span>
                </button>
                <button
                  onClick={onOpenAssistant}
                  className="inline-flex items-center justify-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-4 py-3 font-mono text-[11px] font-bold text-white transition hover:bg-white/15 sm:px-5 sm:text-xs"
                >
                  <MessageSquare className="h-3.5 w-3.5 shrink-0" />
                  <span>Book Call</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6 border-t border-white/10 pt-8 font-mono text-xs sm:grid-cols-4 sm:gap-8">
              <div className="min-w-0">
                <div className="text-[10px] uppercase tracking-widest text-white/45">
                  PAGES
                </div>
                <div className="mt-2.5 flex flex-col gap-1.5 text-white/80">
                  <Link href="/" className="hover:text-[#CEE49F]">Home</Link>
                  <Link href="/work" className="hover:text-[#CEE49F]">Work ({PROJECTS.length} Cases)</Link>
                  <Link href="/services" className="hover:text-[#CEE49F]">Services</Link>
                  <Link href="/education" className="hover:text-[#CEE49F]">Education &amp; Certs</Link>
                  <Link href="/about" className="hover:text-[#CEE49F]">About &amp; Desk</Link>
                  <Link href="/playground" className="hover:text-[#CEE49F]">Dance Playground</Link>
                  <Link href="/contact" className="hover:text-[#CEE49F]">Contact Page</Link>
                </div>
              </div>

              <div className="min-w-0">
                <div className="text-[10px] uppercase tracking-widest text-white/45">
                  CONNECTIONS
                </div>
                <div className="mt-2.5 flex flex-col gap-1.5 text-white/80">
                  {PROFILE.connections.slice(0, 4).map((c) => (
                    <a
                      key={c.id}
                      href={c.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-[#CEE49F]"
                    >
                      {c.label} ↗
                    </a>
                  ))}
                </div>
              </div>

              <div className="min-w-0">
                <div className="text-[10px] uppercase tracking-widest text-white/45">
                  LOCAL TIME
                </div>
                <LiveClock className="mt-2.5 block text-white" prefix="" />
                <div className="mt-1 text-[10px] text-white/45">
                  {PROFILE.gmtLabel} · Bengaluru
                </div>
              </div>

              <div className="min-w-0">
                <div className="text-[10px] uppercase tracking-widest text-white/45">
                  STATUS
                </div>
                <div className="mt-2.5 flex items-center gap-2 text-[#CEE49F]">
                  <span className="h-2 w-2 rounded-full bg-[#CEE49F] animate-pulse" />
                  <span>Open for UI/UX roles</span>
                </div>
                <div className="mt-1 text-[10px] text-white/55">{PROFILE.phone}</div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 font-mono text-[11px] text-white/50">
              <span>© 2026 {PROFILE.name}</span>
              <button
                type="button"
                onClick={() => {
                  playMicroClick();
                  scrollToTopSmooth(1800);
                }}
                className="inline-flex items-center gap-1 text-white/80 transition hover:text-[#CEE49F]"
              >
                <span>Back to top</span>
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
