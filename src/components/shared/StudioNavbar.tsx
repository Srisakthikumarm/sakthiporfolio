"use client";

import {
  Aperture,
  ArrowUpRight,
  Award,
  Command,
  Compass,
  FileText,
  Layers,
  Menu,
  Mountain,
  Music,
  Radio,
  Shuffle,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { PROFILE, PROJECTS } from "@/data/portfolio";
import { playMicroClick } from "@/lib/audio";
import { useHolidayMode } from "@/lib/holiday";
import { LiveClock } from "./LiveClock";
import { SakthiLogo } from "./SakthiLogo";

const NAV_ROUTES = [
  {
    href: "/",
    code: "01",
    label: "HOME",
    tag: "Living 3D Sky & 12-Act Scroll Story",
    stat: "Worlds + Weather",
    accent: "from-[#8CB0D4] via-[#CDE1F4] to-[#264653] text-white",
    icon: Mountain,
    chips: ["Nano Banana Landscapes", "Winter/Rain/Snow", "3-Pose Plinth"],
  },
  {
    href: "/work",
    code: "02",
    label: "WORK",
    tag: `Editorial Card Deck & ${PROJECTS.length} Case Studies`,
    stat: `${PROJECTS.length} Shipped`,
    accent: "from-[#171717] to-[#2C363F] text-[#FFFAF3]",
    icon: Layers,
    chips: ["WORK 3D Perch", "Swing / Flair", "Mix Shuffle"],
  },
  {
    href: "/services",
    code: "03",
    label: "SERVICES",
    tag: "Sprint Blueprint Builder & SaaS Craft",
    stat: "79 → 97 A11y",
    accent: "from-[#0B1E24] to-[#1D3B32] text-[#CEE49F]",
    icon: Compass,
    chips: ["Scope Builder", "Figma Tokens", "ASP.NET / Next.js"],
  },
  {
    href: "/education",
    code: "04",
    label: "EDUCATION",
    tag: "Timeline Vault & Verified Credentials",
    stat: "CGPA 7.35",
    accent: "from-[#1E293B] to-[#0F172A] text-[#FFFAF3]",
    icon: Award,
    chips: ["2021–2026 Timeline", "Coursework", "Skill Filter"],
  },
  {
    href: "/about",
    code: "05",
    label: "ABOUT",
    tag: "Tactile Organised Chaos & Hobby Lens",
    stat: "5 Hobbies",
    accent: "from-[#3D2C1E] to-[#1F1711] text-[#EFE6D5]",
    icon: Aperture,
    chips: ["Draggable Desk", "Photography 35mm", "Viewfinder Sync"],
  },
  {
    href: "/playground",
    code: "06",
    label: "PLAYGROUND",
    tag: "Stage Lighting & Synced Beat Dances",
    stat: "94–118 BPM",
    accent: "from-[#062C22] to-[#0B1120] text-[#CEE49F]",
    icon: Music,
    chips: ["Play/Pause Synth", "Club/Studio Lights", "8 Dances"],
  },
  {
    href: "/contact",
    code: "07",
    label: "CONTACT",
    tag: "Live Availability Radar & Direct Postcard",
    stat: "< 24h Reply",
    accent: "from-[#111113] to-[#1E293B] text-[#FFFAF3]",
    icon: Radio,
    chips: ["Quick Role Tags", "Resume PDF", "Bengaluru IST"],
  },
] as const;

export function StudioNavbar({
  soundOn,
  onToggleSound,
  onOpenResume,
  onOpenPalette,
  onOpenAssistant,
  scenicHide = false,
}: {
  soundOn: boolean;
  onToggleSound: () => void;
  onOpenResume: () => void;
  onOpenPalette: () => void;
  onOpenAssistant: () => void;
  scenicHide?: boolean;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState(0);
  const [holidayMode, setHolidayMode] = useHolidayMode();
  const pathname = usePathname();
  const router = useRouter();
  const activeRoutePreview = NAV_ROUTES[hoveredIdx] ?? NAV_ROUTES[0];
  const PreviewIcon = activeRoutePreview.icon;

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        return;
      }
      const num = parseInt(e.key, 10);
      if (num >= 1 && num <= NAV_ROUTES.length) {
        const target = NAV_ROUTES[num - 1];
        playMicroClick(680);
        setMenuOpen(false);
        router.push(target.href);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen, router]);

  const surpriseRoute = () => {
    const others = NAV_ROUTES.filter((r) => r.href !== pathname);
    const pick = others[Math.floor(Math.random() * others.length)] ?? NAV_ROUTES[1];
    playMicroClick(740);
    setMenuOpen(false);
    router.push(pick.href);
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 px-2.5 py-2.5 transition-all duration-500 sm:px-6 sm:py-3 ${
          scenicHide && !menuOpen
            ? "pointer-events-none -translate-y-4 opacity-0"
            : "translate-y-0 opacity-100"
        }`}
      >
        <div className="relative mx-auto flex max-w-7xl items-center justify-between gap-2 rounded-2xl border border-black/[0.08] bg-[#FAF8F4]/96 px-2.5 py-1.5 text-[#18181B] shadow-[0_8px_28px_rgba(15,23,42,0.09)] sm:gap-3 sm:px-4 md:bg-[#FAF8F4]/86 md:backdrop-blur-xl">
          {holidayMode && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-1 left-6 right-6 flex justify-between"
            >
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((idx) => (
                <span
                  key={idx}
                  className={`h-1.5 w-1.5 rounded-full shadow-sm ${
                    idx % 4 === 0
                      ? "bg-[#DC2626] shadow-[0_0_6px_#DC2626]"
                      : idx % 4 === 1
                      ? "bg-[#FBBF24] shadow-[0_0_6px_#FBBF24]"
                      : idx % 4 === 2
                      ? "bg-[#16A34A] shadow-[0_0_6px_#16A34A]"
                      : "bg-[#CEE49F] shadow-[0_0_6px_#CEE49F]"
                  }`}
                />
              ))}
            </div>
          )}
          <div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
            <Link
              href="/"
              onClick={() => playMicroClick()}
              className="flex shrink-0 items-center justify-center rounded-xl transition hover:scale-105"
              aria-label="Sri Sakthi Kumar M Home"
            >
              <SakthiLogo className="h-8 w-8 sm:h-9 sm:w-9" />
            </Link>

            <Link
              href="/"
              onClick={() => playMicroClick()}
              className="truncate font-sans text-[11px] font-semibold tracking-tight text-[#18181B]/90 transition hover:text-[#18181B] sm:text-xs"
            >
              SriSakthi · UI/UX
            </Link>
          </div>

          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={() => {
                playMicroClick(holidayMode ? 580 : 760);
                setHolidayMode(!holidayMode);
              }}
              className={`inline-flex h-8 items-center gap-1 rounded-xl border px-2 font-mono text-[10px] font-bold transition sm:h-8.5 sm:px-2.5 sm:text-[11px] ${
                holidayMode
                  ? "border-[#991B1B]/25 bg-[#991B1B]/12 text-[#991B1B] hover:bg-[#991B1B]/20"
                  : "border-black/10 bg-white/80 text-[#18181B]/75 hover:bg-white"
              }`}
              title="Toggle Christmas Holiday Edition (Santa Hat, Tree & Gifts) vs Classic Edition"
            >
              <Sparkles className="h-3 w-3 shrink-0" />
              <span className="hidden sm:inline">{holidayMode ? "Xmas" : "Classic"}</span>
            </button>

            <button
              onClick={onToggleSound}
              className="inline-flex h-8 items-center gap-1 rounded-xl border border-black/10 bg-white/80 px-2.5 font-sans text-[11px] font-medium text-[#18181B] transition hover:bg-white sm:h-8.5 sm:gap-1.5 sm:px-3 sm:text-xs"
              aria-label="Toggle ambient audio"
            >
              {soundOn ? (
                <Volume2 className="h-3.5 w-3.5 text-emerald-700" />
              ) : (
                <VolumeX className="h-3.5 w-3.5 opacity-65" />
              )}
              <span className="hidden md:inline">Sound</span>
            </button>

            <button
              onClick={() => {
                playMicroClick();
                onOpenPalette();
              }}
              className="hidden h-8.5 items-center gap-1 rounded-xl border border-black/10 bg-white/80 px-3 font-mono text-[11px] font-medium text-[#18181B]/80 transition hover:bg-white md:inline-flex"
              title="Command Palette (Cmd+K)"
            >
              <Command className="h-3 w-3" />
              <span>K</span>
            </button>

            <button
              onClick={() => {
                playMicroClick();
                onOpenResume();
              }}
              className="inline-flex h-8 items-center gap-1 rounded-xl border border-black/12 bg-[#DDE4C3] px-2.5 font-sans text-[11px] font-semibold text-[#18181B] transition hover:brightness-95 sm:h-8.5 sm:gap-1.5 sm:px-3.5 sm:text-xs"
            >
              <FileText className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
              <span>Resume</span>
            </button>

            <button
              onClick={() => {
                playMicroClick(680);
                setMenuOpen((v) => !v);
              }}
              className="inline-flex h-8 items-center gap-1 rounded-xl bg-[#18181B] px-3 font-sans text-[11px] font-semibold text-[#FAF8F4] transition hover:bg-[#2A2A2E] sm:h-8.5 sm:gap-1.5 sm:px-4 sm:text-xs"
              aria-label="Open navigation menu"
            >
              {menuOpen ? <X className="h-3.5 w-3.5" /> : <Menu className="h-3.5 w-3.5" />}
              <span>{menuOpen ? "Close" : "Menu"}</span>
            </button>
          </div>
        </div>
      </header>

      {menuOpen && (
        <div
          onClick={() => setMenuOpen(false)}
          className="fixed inset-0 z-[54] bg-black/30 backdrop-blur-[3px] transition-opacity"
        />
      )}

      {/* Interactive 2-Column Spatial Route Directory Drawer */}
      <aside
        data-lenis-prevent
        onWheel={(e) => e.stopPropagation()}
        aria-hidden={!menuOpen}
        className={`fixed top-3 right-3 left-3 z-[55] max-h-[88dvh] overflow-y-auto overscroll-contain rounded-2xl border border-black/15 bg-[#EAEAE6] p-4 text-[#171717] shadow-[0_28px_80px_rgba(0,0,0,0.28)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] sm:top-5 sm:right-8 sm:left-auto sm:w-[calc(100vw-4rem)] sm:max-w-[740px] sm:rounded-[28px] sm:p-8 ${
          menuOpen
            ? "translate-y-0 scale-100 opacity-100 pointer-events-auto"
            : "-translate-y-3 scale-95 opacity-0 pointer-events-none"
        }`}
      >
        {/* Top Row: Monogram + Keys hint + Close */}
        <div className="flex items-center justify-between pb-5">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              onClick={() => {
                playMicroClick();
                setMenuOpen(false);
              }}
              className="flex shrink-0 items-center justify-center rounded-xl transition hover:scale-105"
              aria-label="Sri Sakthi Kumar M Home"
            >
              <SakthiLogo className="h-10 w-10" />
            </Link>
            <div className="hidden font-mono text-[10px] font-bold uppercase tracking-widest text-[#8D8A84] sm:block">
              INTERACTIVE DIRECTORY · PRESS KEYS 1–7
            </div>
          </div>

          <button
            onClick={() => {
              playMicroClick();
              setMenuOpen(false);
            }}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-black/20 bg-white/80 text-[#171717] transition hover:bg-[#171717] hover:text-white"
            aria-label="Close navigation menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid gap-6 md:grid-cols-12">
          {/* Left: Kinetic Route List with Accent Highlights */}
          <nav className="flex flex-col border-t border-black/12 md:col-span-7">
            {NAV_ROUTES.map((item, idx) => {
              const isActive =
                item.href === "/" ? pathname === "/" : pathname?.startsWith(item.href);
              const isHovered = idx === hoveredIdx;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onMouseEnter={() => {
                    playMicroClick(520 + idx * 35);
                    setHoveredIdx(idx);
                  }}
                  onClick={() => {
                    playMicroClick(700);
                    setMenuOpen(false);
                  }}
                  className={`group flex items-center justify-between border-b border-black/12 px-2 py-2.5 transition-all duration-200 ${
                    isHovered ? "rounded-xl bg-white/75 pl-3 shadow-sm" : ""
                  }`}
                >
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono text-[10px] font-bold text-[#8D8A84]">
                      [{idx + 1}]
                    </span>
                    <span
                      className={`text-xl font-semibold tracking-tight transition-transform duration-200 group-hover:translate-x-1 sm:text-[26px] ${
                        isActive ? "line-through decoration-2 text-[#171717]" : "text-[#171717]"
                      }`}
                    >
                      {item.label}
                    </span>
                  </div>
                  <span
                    className={`font-mono text-[10px] font-bold transition ${
                      isActive
                        ? "rounded-full bg-[#CEE49F] px-2.5 py-0.5 text-[#0F0F0F]"
                        : isHovered
                        ? "rounded-full bg-[#171717] px-2.5 py-0.5 text-[#CEE49F]"
                        : "text-[#8D8A84]"
                    }`}
                  >
                    {isActive ? "CURRENT" : isHovered ? "OPEN ↗" : item.code}
                  </span>
                </Link>
              );
            })}
          </nav>

          {/* Right: Unique Dynamic Route Blueprint Preview Stage */}
          <div className="flex flex-col justify-between gap-4 md:col-span-5">
            <Link
              href={activeRoutePreview.href}
              onClick={() => {
                playMicroClick(700);
                setMenuOpen(false);
              }}
              className={`group relative flex flex-1 flex-col justify-between overflow-hidden rounded-3xl bg-gradient-to-br p-5 shadow-lg transition-all duration-300 hover:scale-[1.01] ${activeRoutePreview.accent}`}
            >
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-white/15 px-2.5 py-1 font-mono text-[9px] font-bold uppercase tracking-widest backdrop-blur">
                  {activeRoutePreview.code} · {activeRoutePreview.stat}
                </span>
                <PreviewIcon className="h-5 w-5 opacity-90 transition-transform group-hover:rotate-12 group-hover:scale-110" />
              </div>

              <div className="my-4">
                <div className="text-3xl font-bold tracking-tight">
                  {activeRoutePreview.label}
                </div>
                <p className="mt-1 text-xs leading-relaxed opacity-85">
                  {activeRoutePreview.tag}
                </p>
              </div>

              <div className="space-y-2 border-t border-white/15 pt-3">
                <div className="flex flex-wrap gap-1.5">
                  {activeRoutePreview.chips.map((ch) => (
                    <span
                      key={ch}
                      className="rounded-full bg-black/25 px-2.5 py-0.5 font-mono text-[9px] font-semibold backdrop-blur"
                    >
                      {ch}
                    </span>
                  ))}
                </div>
                <div className="flex items-center justify-between pt-1 font-mono text-[10px] font-bold uppercase tracking-wider">
                  <span>Enter Section</span>
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </div>
            </Link>

            <div className="rounded-2xl border border-black/10 bg-white/75 px-4 py-3 font-mono text-[10px] text-[#171717]">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#8D8A84]">LOCAL TIME</span>
                <LiveClock />
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Interactive Shortcuts */}
        <div className="mt-5 flex flex-col gap-3 border-t border-black/10 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
            <button
              onClick={surpriseRoute}
              className="inline-flex items-center justify-center gap-1 rounded-full border border-black/20 bg-[#DDE4C3] px-3.5 py-2 font-mono text-[10px] font-bold uppercase tracking-wider text-[#0F0F0F] transition hover:brightness-95 sm:py-1.5"
            >
              <Shuffle className="h-3 w-3 shrink-0" />
              <span>Surprise Route</span>
            </button>
            <button
              onClick={() => {
                playMicroClick();
                setMenuOpen(false);
                onOpenAssistant();
              }}
              className="rounded-full bg-[#171717] px-3.5 py-2 font-mono text-[10px] font-bold uppercase tracking-wider text-[#CEE49F] transition hover:opacity-90 sm:py-1.5"
            >
              Hire / Ask AI
            </button>
            <button
              onClick={() => {
                playMicroClick();
                setMenuOpen(false);
                onOpenResume();
              }}
              className="col-span-2 rounded-full border border-black/20 bg-white/80 px-3.5 py-2 font-mono text-[10px] font-bold uppercase tracking-wider text-[#171717] transition hover:bg-[#CEE49F] sm:col-span-1 sm:py-1.5"
            >
              Resume PDF
            </button>
          </div>

          <a
            href={`mailto:${PROFILE.email}`}
            className="font-mono text-[11px] font-semibold text-[#171717] underline decoration-[#171717]/40 underline-offset-4 hover:decoration-[#171717]"
          >
            {PROFILE.email}
          </a>
        </div>
      </aside>
    </>
  );
}
