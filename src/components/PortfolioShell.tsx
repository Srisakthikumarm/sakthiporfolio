"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { Bot } from "lucide-react";
import { useEffect, useRef, useState } from "react";

gsap.registerPlugin(ScrollTrigger);
import { ProjectCaseStudy } from "@/data/portfolio";
import { toggleAmbientSound } from "@/lib/audio";
import { SkyStudioPortfolio } from "./SkyStudioPortfolio";
import { CaseStudyModal } from "./shared/CaseStudyModal";
import { CommandPalette } from "./shared/CommandPalette";
import { RecruiterAssistantModal } from "./shared/RecruiterAssistantModal";
import { ResumeModal } from "./shared/ResumeModal";

export function PortfolioShell() {
  const [selectedProject, setSelectedProject] = useState<ProjectCaseStudy | null>(null);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [showFloatingAi, setShowFloatingAi] = useState(false);
  const lenisRef = useRef<Lenis | null>(null);

  // Smooth scrolling via Lenis on desktop fine pointers only (native OS momentum scroll on mobile touch!)
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 768) return;
    const lenis = new Lenis({
      lerp: 0.135,
      smoothWheel: true,
      wheelMultiplier: 1.18,
    });
    lenisRef.current = lenis;
    const onScroll = () => ScrollTrigger.update();
    lenis.on("scroll", onScroll);

    const tickerFn = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tickerFn);
    gsap.ticker.lagSmoothing(0);

    const onScrollTop = (e: Event) => {
      if (!lenisRef.current) return;
      e.preventDefault();
      const ce = e as CustomEvent<{ durationMs?: number }>;
      lenisRef.current.scrollTo(0, {
        duration: Math.max(1.0, (ce.detail?.durationMs ?? 1700) / 1000),
      });
    };
    const onResetScroll = () => {
      if (!window.location.hash) {
        window.scrollTo(0, 0);
        lenisRef.current?.scrollTo(0, { immediate: true, force: true });
        ScrollTrigger.refresh();
      }
    };
    if (!window.location.hash) {
      window.scrollTo(0, 0);
      lenis.scrollTo(0, { immediate: true, force: true });
    }
    window.addEventListener("sakthi-scroll-top", onScrollTop);
    window.addEventListener("sakthi-reset-scroll", onResetScroll);

    return () => {
      window.removeEventListener("sakthi-scroll-top", onScrollTop);
      window.removeEventListener("sakthi-reset-scroll", onResetScroll);
      lenisRef.current = null;
      gsap.ticker.remove(tickerFn);
      lenis.off("scroll", onScroll);
      lenis.destroy();
    };
  }, []);

  // Show the floating Ask AI pill only after scrolling past the Hero card (cached threshold, zero layout thrash)
  useEffect(() => {
    let heroSpan = 1;
    let heroTop = 0;
    const measureHero = () => {
      const hero = document.getElementById("hero");
      const vh = Math.max(window.innerHeight, 1);
      if (hero) {
        heroTop = hero.offsetTop;
        heroSpan = Math.max(hero.offsetHeight - vh, 1);
      } else {
        heroTop = 0;
        heroSpan = vh * 0.8;
      }
    };
    const updateVisibility = () => {
      const p = Math.max(0, Math.min(1, (window.scrollY - heroTop) / heroSpan));
      setShowFloatingAi((prev) => {
        const next = p >= 0.52;
        return prev === next ? prev : next;
      });
    };

    measureHero();
    updateVisibility();
    window.addEventListener("scroll", updateVisibility, { passive: true });
    window.addEventListener("resize", measureHero, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateVisibility);
      window.removeEventListener("resize", measureHero);
    };
  }, []);

  // Pause background Lenis smooth scroll whenever any modal/drawer or certificate popup locks viewport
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

  // Global keyboard shortcuts: Cmd/Ctrl+K and Escape
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((v) => !v);
        return;
      }
      if (e.key === "Escape") {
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
    <>
      <SkyStudioPortfolio
        onSelectProject={setSelectedProject}
        onOpenResume={() => setResumeOpen(true)}
        onOpenAssistant={() => setAssistantOpen(true)}
        onOpenPalette={() => setPaletteOpen(true)}
        soundOn={soundOn}
        onToggleSound={() => setSoundOn(toggleAmbientSound())}
      />

      <CaseStudyModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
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
          aria-hidden={!showFloatingAi}
          tabIndex={showFloatingAi ? 0 : -1}
          className={`fixed bottom-4 right-4 z-40 inline-flex items-center gap-1.5 rounded-full border border-[#18181B]/15 bg-[#18181B] px-3.5 py-2 font-mono text-[10px] font-bold tracking-wider text-[#CEE49F] shadow-xl transition-all duration-300 hover:scale-[1.03] hover:bg-[#0B0B0B] sm:bottom-5 sm:right-5 sm:gap-2 sm:px-4 sm:py-2.5 sm:text-[11px] ${
            showFloatingAi
              ? "pointer-events-auto translate-y-0 opacity-100"
              : "pointer-events-none translate-y-3 opacity-0"
          }`}
        >
          <Bot className="h-3.5 w-3.5" />
          <span>ASK AI AGENT</span>
        </button>
      )}
    </>
  );
}
