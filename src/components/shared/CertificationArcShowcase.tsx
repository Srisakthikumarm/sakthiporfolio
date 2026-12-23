"use client";

import {
  ArrowLeft,
  ArrowRight,
  Award,
  ExternalLink,
  Maximize2,
  Mouse,
  Sparkles,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CERTIFICATIONS, CertificationItem } from "@/data/portfolio";
import { playMicroClick } from "@/lib/audio";
import { acquireScrollLock } from "@/lib/scroll";

export function CertificationArcShowcase({
  items = CERTIFICATIONS,
  variant = "full",
  theme = "paper",
  glassCardClass,
}: {
  items?: CertificationItem[];
  variant?: "full" | "compact";
  theme?: "paper" | "sky";
  glassCardClass?: string;
}) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [targetIdx, setTargetIdx] = useState(0);
  const targetIdxRef = useRef(0);
  const smoothIdxRef = useRef(0);
  const [smoothIdx, setSmoothIdx] = useState(0);
  const [viewportW, setViewportW] = useState(1280);
  const [lightboxCert, setLightboxCert] = useState<CertificationItem | null>(null);
  const wheelAccumRef = useRef(0);
  const modalBodyRef = useRef<HTMLDivElement | null>(null);
  const dragStartRef = useRef<{ x: number; y: number; idx: number; locked: "h" | "v" | null } | null>(null);

  const count = Math.max(items.length, 1);

  useEffect(() => {
    if (!lightboxCert) return;
    const releaseLock = acquireScrollLock();

    const blockBackdropWheel = (e: WheelEvent) => {
      const scroller = modalBodyRef.current;
      if (scroller && scroller.contains(e.target as Node) && scroller.scrollHeight > scroller.clientHeight + 2) {
        return;
      }
      e.preventDefault();
    };
    const blockBackdropTouch = (e: TouchEvent) => {
      const scroller = modalBodyRef.current;
      if (scroller && scroller.contains(e.target as Node) && scroller.scrollHeight > scroller.clientHeight + 2) {
        return;
      }
      e.preventDefault();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxCert(null);
    };

    window.addEventListener("wheel", blockBackdropWheel, { passive: false, capture: true });
    window.addEventListener("touchmove", blockBackdropTouch, { passive: false, capture: true });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("wheel", blockBackdropWheel, true);
      window.removeEventListener("touchmove", blockBackdropTouch, true);
      window.removeEventListener("keydown", onKey);
      releaseLock();
    };
  }, [lightboxCert]);

  useEffect(() => {
    const sync = () => setViewportW(window.innerWidth);
    sync();
    window.addEventListener("resize", sync, { passive: true });
    return () => window.removeEventListener("resize", sync);
  }, []);

  // Smooth spring animation loop for the inclined half-circle dial
  useEffect(() => {
    let raf = 0;
    const step = () => {
      const diff = targetIdxRef.current - smoothIdxRef.current;
      if (Math.abs(diff) > 0.002) {
        smoothIdxRef.current += diff * 0.14;
        setSmoothIdx(smoothIdxRef.current);
      } else if (smoothIdxRef.current !== targetIdxRef.current) {
        smoothIdxRef.current = targetIdxRef.current;
        setSmoothIdx(smoothIdxRef.current);
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, []);

  const goTo = (nextRaw: number) => {
    targetIdxRef.current = nextRaw;
    setTargetIdx(nextRaw);
  };

  // Non-passive mouse-wheel rotation while hovering the inclined half-circle stage
  useEffect(() => {
    const el = stageRef.current;
    if (!el || count <= 1) return;

    const onWheel = (e: WheelEvent) => {
      const horizontal = Math.abs(e.deltaX) > Math.abs(e.deltaY);
      const primary = horizontal ? e.deltaX : e.deltaY;
      if (Math.abs(primary) < 3) return;

      const cur = targetIdxRef.current;
      const clampedMod = ((cur % count) + count) % count;

      // Allow normal page scroll at boundaries when scrolling vertically so users are never trapped
      if (!horizontal) {
        if (primary > 0 && cur >= count - 1) return;
        if (primary < 0 && cur <= 0) return;
      }

      e.preventDefault();
      wheelAccumRef.current += primary;

      if (Math.abs(wheelAccumRef.current) >= 42) {
        const dir = wheelAccumRef.current > 0 ? 1 : -1;
        wheelAccumRef.current = 0;
        const next = horizontal
          ? cur + dir
          : Math.max(0, Math.min(count - 1, clampedMod + dir));
        if (next !== cur) {
          playMicroClick(dir > 0 ? 680 : 580);
          goTo(next);
        }
      }
    };

    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [count]);

  const activeNormalized = ((targetIdx % count) + count) % count;
  const activeCert = items[activeNormalized] ?? items[0];

  const isMob = viewportW < 640;
  const isCompact = variant === "compact";
  const stageH = isMob ? (isCompact ? 290 : 320) : isCompact ? 345 : 425;
  const rx = isMob ? 122 : isCompact ? 185 : 300;
  const ry = isMob ? 50 : isCompact ? 68 : 98;
  const inclineSlope = isMob ? 18 : isCompact ? 30 : 48;
  const stepRad = count <= 4 ? 0.68 : isMob ? 0.56 : 0.48;

  const badgeTextClass =
    theme === "sky" ? "opacity-75" : "text-[#8D8A84]";
  const stageShellClass =
    theme === "sky"
      ? glassCardClass ?? "border-white/20 bg-black/45 md:backdrop-blur-xl"
      : "border-black/10 bg-[#FAF8F4]";

  return (
    <div className="space-y-4">
      <div
        ref={stageRef}
        onPointerDown={(e) => {
          dragStartRef.current = { x: e.clientX, y: e.clientY, idx: targetIdxRef.current, locked: null };
        }}
        onPointerMove={(e) => {
          if (!dragStartRef.current) return;
          const dx = e.clientX - dragStartRef.current.x;
          const dy = e.clientY - dragStartRef.current.y;
          if (!dragStartRef.current.locked && (Math.abs(dx) > 10 || Math.abs(dy) > 10)) {
            dragStartRef.current.locked = Math.abs(dy) > Math.abs(dx) ? "v" : "h";
          }
          if (dragStartRef.current.locked !== "h") return;
          if (Math.abs(dx) > 48) {
            const shift = dx < 0 ? 1 : -1;
            const next = dragStartRef.current.idx + shift;
            dragStartRef.current = { x: e.clientX, y: e.clientY, idx: next, locked: "h" };
            playMicroClick(shift > 0 ? 680 : 580);
            goTo(next);
          }
        }}
        onPointerUp={() => {
          dragStartRef.current = null;
        }}
        onPointerLeave={() => {
          dragStartRef.current = null;
        }}
        className={`relative touch-pan-y overflow-hidden rounded-[1.8rem] border p-4 select-none sm:rounded-[2.2rem] sm:p-6 ${stageShellClass}`}
      >
        {/* Top Interactive Control Header */}
        <div className="relative z-30 flex flex-wrap items-center justify-between gap-2">
          <div className={`inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-widest ${badgeTextClass}`}>
            <Mouse className="h-3.5 w-3.5" />
            <span>Scroll Mouse or Drag · Inclined Cert Arc</span>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="rounded-full bg-[#CEE49F] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#0F0F0F]">
              {String(activeNormalized + 1).padStart(2, "0")} /{" "}
              {String(count).padStart(2, "0")}
            </span>
            <button
              type="button"
              onClick={() => {
                playMicroClick(560);
                goTo(targetIdx - 1);
              }}
              aria-label="Previous certification"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-current/20 bg-white/80 text-[#171717] transition hover:bg-[#171717] hover:text-[#CEE49F]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                playMicroClick(680);
                goTo(targetIdx + 1);
              }}
              aria-label="Next certification"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-current/20 bg-white/80 text-[#171717] transition hover:bg-[#171717] hover:text-[#CEE49F]"
            >
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Inclined Half-Circle Orbital Track & 3D Certificate Stage */}
        <div
          style={{ height: `${stageH}px` }}
          className="relative mt-2 flex w-full items-center justify-center perspective-[1200px]"
        >
          {/* Tilted Semi-Circular Dial SVG Guide */}
          <svg
            viewBox="0 0 600 280"
            className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
            fill="none"
            aria-hidden="true"
          >
            <g transform="rotate(-8 300 140)">
              <path
                d="M 45 235 A 255 155 0 0 1 555 235"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeDasharray="6 6"
              />
              <path
                d="M 90 235 A 210 125 0 0 1 510 235"
                stroke="#CEE49F"
                strokeWidth="2"
                strokeOpacity="0.65"
              />
              <circle cx="300" cy="80" r="4.5" fill="#CEE49F" />
            </g>
          </svg>

          {items.map((cert, i) => {
            // Shortest signed modular distance so any cert count arcs symmetrically around front apex
            let rel = ((i - smoothIdx) % count + count) % count;
            if (rel > count / 2) rel -= count;

            const theta = rel * stepRad;
            // Smooth horizon fade past +/- 84 deg so only the front half-circle arc is visible at once
            const horizonVis = Math.max(0, 1 - Math.max(0, Math.abs(theta) - 1.12) / 0.42);
            const x = Number((Math.sin(theta) * rx).toFixed(1));
            // Inclined half-circle arc: front card crowns cleanly while flanking wings tilt diagonally along the arc
            const y = Number(
              ((1 - Math.cos(theta)) * ry + Math.sin(theta) * inclineSlope - (isMob ? 8 : 14)).toFixed(1)
            );
            const depthNorm = Math.max(0, Math.min(1, Math.cos(theta * 0.72)));
            const scale = Number((0.68 + depthNorm * 0.32).toFixed(3));
            const rotY = Number((-Math.sin(theta) * 24).toFixed(2));
            const rotX = Number((Math.abs(theta) * 5.5).toFixed(2));
            const rotZ = Number((Math.sin(theta) * 7.5 - 2.5).toFixed(2));
            const opacity = Number(((0.46 + depthNorm * 0.54) * horizonVis).toFixed(3));
            const zIndex = Math.round(depthNorm * 30) + 10;
            const isActive = Math.abs(rel) < 0.35;

            return (
              <article
                key={`${cert.code}-${cert.title}`}
                onClick={() => {
                  if (horizonVis <= 0.05) return;
                  if (isActive) {
                    playMicroClick(720);
                    setLightboxCert(cert);
                  } else {
                    playMicroClick(640);
                    goTo(targetIdx + Math.round(rel));
                  }
                }}
                style={{
                  transform: `translate3d(${x}px, ${y}px, 0px) scale(${scale}) rotateY(${rotY}deg) rotateX(${rotX}deg) rotateZ(${rotZ}deg)`,
                  opacity,
                  zIndex,
                  pointerEvents: horizonVis <= 0.08 ? "none" : "auto",
                }}
                className={`group absolute cursor-pointer overflow-hidden rounded-2xl border bg-white text-[#171717] shadow-2xl transition-shadow ${
                  isCompact
                    ? "w-[218px] sm:w-[272px]"
                    : "w-[232px] sm:w-[320px]"
                } ${
                  isActive
                    ? "border-[#171717] ring-2 ring-[#CEE49F]"
                    : "border-black/15 hover:border-black/40"
                }`}
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-[#141517]">
                  <img
                    src={cert.image}
                    alt={`${cert.title} certificate`}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                  <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-[#171717]/90 px-2.5 py-0.5 font-mono text-[9px] font-bold uppercase text-[#CEE49F] md:bg-[#171717]/85 md:backdrop-blur">
                    <Award className="h-3 w-3" />
                    CERT {cert.code}
                  </span>
                  {isActive && (
                    <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-full bg-[#CEE49F] px-2.5 py-0.5 font-mono text-[9px] font-bold text-[#0F0F0F] shadow">
                      <Maximize2 className="h-2.5 w-2.5" />
                      VIEW
                    </span>
                  )}
                </div>

                <div className="p-3 sm:p-4">
                  <div className="flex items-center justify-between gap-2 font-mono text-[9px] font-bold uppercase text-[#8D8A84] sm:text-[10px]">
                    <span className="truncate">{cert.provider}</span>
                    <span className="shrink-0">{cert.period}</span>
                  </div>
                  <h3 className="mt-1 line-clamp-2 text-xs font-bold leading-snug text-[#171717] sm:text-sm">
                    {cert.title}
                  </h3>
                  <div className="mt-2 truncate font-mono text-[9px] text-[#171717]/65 sm:text-[10px]">
                    {cert.focus}
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Active Credential Spotlight Strip + LinkedIn Sync Status */}
        {activeCert && (
          <div className="relative z-30 mt-3 flex flex-col gap-3 rounded-2xl border border-current/15 bg-white/95 px-4 py-3.5 text-[#171717] sm:flex-row sm:items-center sm:justify-between md:bg-white/85 md:backdrop-blur-md">
            <div className="min-w-0 w-full sm:flex-1">
              <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] font-bold uppercase text-[#8D8A84]">
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-emerald-700" />
                <span className="truncate">ACTIVE CREDENTIAL · {activeCert.provider}</span>
              </div>
              <p className="mt-1 text-xs font-medium leading-relaxed text-[#171717]/85">
                {activeCert.takeaway}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
              <button
                type="button"
                onClick={() => {
                  playMicroClick(700);
                  setLightboxCert(activeCert);
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#171717] px-3.5 py-1.5 font-mono text-[10px] font-bold text-[#CEE49F] transition hover:brightness-110"
              >
                <Maximize2 className="h-3 w-3" />
                <span>Open Certificate</span>
              </button>
              <a
                href={activeCert.credentialUrl ?? "https://www.linkedin.com/in/srisakthikumar/details/certifications/"}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-full border border-black/15 bg-[#FAF8F4] px-3 py-1.5 font-mono text-[10px] font-bold text-[#171717] transition hover:bg-[#CEE49F]"
              >
                <span>{activeCert.credentialUrl?.includes("linkedin.com") ? "LinkedIn" : "Verify"}</span>
                <ExternalLink className="h-3 w-3 shrink-0" />
              </a>
            </div>
          </div>
        )}
      </div>

      {/* Full-Size Certificate Image Preview Modal (portaled to body with full desktop & mobile scroll lock) */}
      {lightboxCert &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            data-lenis-prevent
            onWheel={(e) => e.stopPropagation()}
            onTouchMove={(e) => e.stopPropagation()}
            className="fixed inset-0 z-[150] flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm sm:p-5"
            onClick={() => setLightboxCert(null)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-black/15 bg-[#FAF8F4] text-[#171717] shadow-2xl"
            >
              <div className="flex shrink-0 items-center justify-between gap-3 border-b border-black/10 px-4 py-3.5 sm:px-5 sm:py-4">
                <div className="min-w-0">
                  <div className="font-mono text-[9.5px] font-bold uppercase tracking-wider text-[#8D8A84] sm:text-[10px] sm:tracking-widest">
                    CERT {lightboxCert.code} · {lightboxCert.provider} · {lightboxCert.period}
                    {lightboxCert.credentialId ? ` · ID: ${lightboxCert.credentialId}` : ""}
                  </div>
                  <h3 className="mt-0.5 text-sm font-bold leading-snug sm:text-lg">
                    {lightboxCert.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setLightboxCert(null)}
                  aria-label="Close certificate preview"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-black/15 bg-white hover:bg-[#171717] hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div ref={modalBodyRef} className="overflow-y-auto overscroll-contain">
                <div className="bg-[#141517] p-3.5 sm:p-6">
                  <img
                    src={lightboxCert.image}
                    alt={lightboxCert.title}
                    className="mx-auto max-h-[38dvh] w-full rounded-xl object-contain shadow-lg sm:max-h-[48vh]"
                  />
                </div>
                <div className="space-y-3 p-4 sm:p-5">
                  <p className="text-xs leading-relaxed text-[#171717]/80 sm:text-sm">
                    {lightboxCert.takeaway}
                  </p>
                  <div className="grid grid-cols-2 gap-1.5 sm:flex sm:flex-wrap">
                    {lightboxCert.skills.map((s) => (
                      <span
                        key={s}
                        className="rounded-full bg-[#DDE4C3] px-2.5 py-1 text-center font-mono text-[10px] font-bold text-[#171717] last:odd:col-span-2 sm:py-0.5 sm:last:odd:col-span-1"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
