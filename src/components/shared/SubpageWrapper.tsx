"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { ArrowUp, Bot } from "lucide-react";
import Link from "next/link";
import { ReactNode, useEffect, useRef, useState } from "react";

gsap.registerPlugin(ScrollTrigger);
import { PROFILE, ProjectCaseStudy } from "@/data/portfolio";
import { toggleAmbientSound } from "@/lib/audio";
import { useHolidayMode } from "@/lib/holiday";
import { scrollToTopSmooth } from "@/lib/scroll";
import { CaseStudyModal } from "./CaseStudyModal";
import { CommandPalette } from "./CommandPalette";
import { LiveClock } from "./LiveClock";
import { RecruiterAssistantModal } from "./RecruiterAssistantModal";
import { ResumeModal } from "./ResumeModal";
import { SakthiLogo } from "./SakthiLogo";
import { StudioNavbar } from "./StudioNavbar";

export interface SubpageShellControls {
  onSelectProject: (p: ProjectCaseStudy) => void;
  onOpenResume: () => void;
  onOpenAssistant: () => void;
}

export function SubpageWrapper({
  children,
}: {
  children: (controls: SubpageShellControls) => ReactNode;
}) {
  const [selectedProject, setSelectedProject] = useState<ProjectCaseStudy | null>(null);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [holidayMode] = useHolidayMode();
  const mainRef = useRef<HTMLElement | null>(null);
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isTouchOrSmall =
      window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 768;
    const lenis =
      reduce || isTouchOrSmall
        ? null
        : new Lenis({ lerp: 0.135, smoothWheel: true, wheelMultiplier: 1.18 });
    lenisRef.current = lenis;
    const onScroll = () => ScrollTrigger.update();
    lenis?.on("scroll", onScroll);

    const tickerFn = (time: number) => {
      lenis?.raf(time * 1000);
    };
    if (lenis) {
      gsap.ticker.add(tickerFn);
      gsap.ticker.lagSmoothing(0);
    }

    const ctx = !reduce
      ? gsap.context(() => {
          const items = mainRef.current?.querySelectorAll("[data-reveal]");
          if (items && items.length > 0) {
            gsap.set(items, { opacity: 0, y: 20 });
            ScrollTrigger.batch(items, {
              start: "top 90%",
              once: true,
              onEnter: (els) =>
                gsap.to(els, {
                  opacity: 1,
                  y: 0,
                  duration: 0.55,
                  stagger: 0.07,
                  ease: "power3.out",
                  clearProps: "transform",
                }),
            });
          }
        }, mainRef)
      : null;

    const onScrollTop = (e: Event) => {
      if (!lenisRef.current) return;
      e.preventDefault();
      const ce = e as CustomEvent<{ durationMs?: number }>;
      lenisRef.current.scrollTo(0, {
        duration: Math.max(1.0, (ce.detail?.durationMs ?? 1500) / 1000),
      });
    };
    window.addEventListener("sakthi-scroll-top", onScrollTop);

    return () => {
      window.removeEventListener("sakthi-scroll-top", onScrollTop);
      lenisRef.current = null;
      ctx?.revert();
      if (lenis) {
        gsap.ticker.remove(tickerFn);
        lenis.off("scroll", onScroll);
        lenis.destroy();
      }
    };
  }, []);

  useEffect(() => {
    const anyModalOpen = Boolean(selectedProject) || resumeOpen || paletteOpen || assistantOpen;
    if (anyModalOpen) {
      lenisRef.current?.stop();
    } else {
      lenisRef.current?.start();
    }
  }, [selectedProject, resumeOpen, paletteOpen, assistantOpen]);

  useEffect(() => {
    const onLock = (e: Event) => {
      const ce = e as CustomEvent<{ locked?: boolean }>;
      if (ce.detail?.locked) {
        lenisRef.current?.stop();
      } else {
        lenisRef.current?.start();
      }
    };
    window.addEventListener("sakthi-scroll-lock", onLock);
    return () => window.removeEventListener("sakthi-scroll-lock", onLock);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      } else if (e.key === "Escape") {
        setPaletteOpen(false);
        setSelectedProject(null);
        setResumeOpen(false);
        setAssistantOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div className="relative min-h-screen overflow-x-clip bg-gradient-to-b from-[#DCE7F2] via-[#F4F2EC] to-[#EAE6DD] text-[#171717]">
      {/* Unified World Atmosphere Backdrop across all subpages matching Hero coastal sky */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-cover bg-center opacity-[0.14] md:opacity-[0.16] md:blur-2xl scale-105"
        style={{ backgroundImage: "url('/worlds/vista_alpine_sea.jpg')" }}
      />
      <div className="pointer-events-none fixed inset-0 z-[1] col-lines" />

      <StudioNavbar
        soundOn={soundOn}
        onToggleSound={() => setSoundOn(toggleAmbientSound())}
        onOpenResume={() => setResumeOpen(true)}
        onOpenPalette={() => setPaletteOpen(true)}
        onOpenAssistant={() => setAssistantOpen(true)}
      />

      <main ref={mainRef} className="relative z-10 pt-20 sm:pt-24">
        {children({
          onSelectProject: setSelectedProject,
          onOpenResume: () => setResumeOpen(true),
          onOpenAssistant: () => setAssistantOpen(true),
        })}
      </main>

      <footer className="relative z-10 px-4 pt-12 pb-10 sm:px-10">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-[#0C0C0D] px-6 py-12 text-[#FFFAF3] shadow-2xl sm:px-12">
          <div className="mb-8 flex flex-col items-start justify-between gap-3 border-b border-white/10 pb-6 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <SakthiLogo className="h-8 w-8 shrink-0" />
              <div className="min-w-0">
                <div className="text-sm font-bold text-[#FFFAF3]">{PROFILE.name}</div>
                <div className="font-mono text-[10px] text-[#CEE49F]">{PROFILE.title}</div>
              </div>
            </div>
            {holidayMode && (
              <span className="whitespace-nowrap rounded-full border border-[#FBBF24]/30 bg-[#991B1B]/25 px-3 py-1 font-mono text-[10px] font-bold text-[#FDE68A]">
                Season&apos;s Greetings · Xmas
              </span>
            )}
          </div>
          <div className="grid grid-cols-2 gap-6 font-mono text-xs sm:grid-cols-4 sm:gap-8">
            <div className="min-w-0">
              <div className="text-[10px] uppercase tracking-widest text-white/45">PAGES</div>
              <div className="mt-2.5 flex flex-col gap-1.5 text-white/80">
                <Link href="/" className="hover:text-[#CEE49F]">Home</Link>
                <Link href="/work" className="hover:text-[#CEE49F]">Work</Link>
                <Link href="/services" className="hover:text-[#CEE49F]">Services</Link>
                <Link href="/education" className="hover:text-[#CEE49F]">Education &amp; Certs</Link>
              </div>
            </div>
            <div className="min-w-0">
              <div className="text-[10px] uppercase tracking-widest text-white/45">EXPLORE</div>
              <div className="mt-2.5 flex flex-col gap-1.5 text-white/80">
                <Link href="/about" className="hover:text-[#CEE49F]">About &amp; Desk</Link>
                <Link href="/playground" className="hover:text-[#CEE49F]">Dance &amp; Play</Link>
                <Link href="/contact" className="hover:text-[#CEE49F]">Contact</Link>
              </div>
            </div>
            <div className="min-w-0 col-span-2 sm:col-span-1">
              <div className="text-[10px] uppercase tracking-widest text-white/45">LOCAL TIME</div>
              <LiveClock className="mt-2.5 block text-white" prefix="" />
              <div className="mt-1 text-[10px] text-white/45">{PROFILE.gmtLabel} · Bengaluru</div>
            </div>
            <div className="min-w-0 col-span-2 sm:col-span-1">
              <div className="text-[10px] uppercase tracking-widest text-white/45">CONTACT</div>
              <a
                href={`mailto:${PROFILE.email}`}
                className="mt-2.5 block truncate text-xs text-[#CEE49F] underline"
              >
                {PROFILE.email}
              </a>
              <div className="mt-1 text-[10px] text-white/55">{PROFILE.phone}</div>
            </div>
          </div>
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5 font-mono text-[11px] text-white/50">
            <span>© 2026 {PROFILE.name}</span>
            <button
              type="button"
              onClick={() => scrollToTopSmooth()}
              className="inline-flex items-center gap-1.5 text-white/80 transition hover:text-[#CEE49F]"
            >
              <span>Back to top</span>
              <ArrowUp className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </footer>

      <CaseStudyModal project={selectedProject} onClose={() => setSelectedProject(null)} />
      <ResumeModal open={resumeOpen} onClose={() => setResumeOpen(false)} />
      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onSelectProject={setSelectedProject}
        onOpenResume={() => setResumeOpen(true)}
        onOpenAssistant={() => setAssistantOpen(true)}
      />
      <RecruiterAssistantModal
        open={assistantOpen}
        onClose={() => setAssistantOpen(false)}
        onSelectProject={setSelectedProject}
        onOpenResume={() => setResumeOpen(true)}
      />

      {!selectedProject && !resumeOpen && !paletteOpen && !assistantOpen && (
        <button
          type="button"
          onClick={() => setAssistantOpen(true)}
          aria-label="Ask Sakthi AI Agent"
          className="fixed bottom-4 right-4 z-40 inline-flex items-center gap-1.5 rounded-full border border-[#18181B]/15 bg-[#18181B] px-3.5 py-2 font-mono text-[10px] font-bold tracking-wider text-[#CEE49F] shadow-xl transition hover:scale-[1.03] hover:bg-[#0B0B0B] sm:bottom-5 sm:right-5 sm:gap-2 sm:px-4 sm:py-2.5 sm:text-[11px]"
        >
          <Bot className="h-3.5 w-3.5" />
          <span>ASK AI AGENT</span>
        </button>
      )}
    </div>
  );
}
