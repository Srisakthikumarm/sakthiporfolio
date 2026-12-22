"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ReactNode, useEffect, useRef, useState } from "react";
import * as THREE from "three";

gsap.registerPlugin(useGSAP, ScrollTrigger);

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * React-Bits / Genjutsu inspired blurred word-by-word entrance calibrated for editorial hero display heads.
 */
export function BlurSplitText({
  text,
  className = "",
  delay = 0.08,
  as: Tag = "div",
}: {
  text: string;
  className?: string;
  delay?: number;
  as?: "h1" | "h2" | "div" | "span";
}) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const words = text.split(" ");

  useGSAP(
    () => {
      const el = wrapRef.current;
      if (!el || prefersReducedMotion()) return;
      if (window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 768) return;
      const targets = el.querySelectorAll<HTMLElement>("[data-word]");
      if (targets.length === 0) return;

      gsap.fromTo(
        targets,
        { opacity: 0, y: 22, filter: "blur(8px)" },
        {
          opacity: 1,
          y: 0,
          filter: "blur(0px)",
          duration: 0.72,
          stagger: 0.055,
          delay,
          ease: "power3.out",
          clearProps: "filter,transform",
        }
      );
    },
    { scope: wrapRef, dependencies: [text] }
  );

  return (
    <Tag ref={wrapRef as never} className={className}>
      {words.map((w, idx) => (
        <span
          key={`${w}-${idx}`}
          data-word
          className="inline-block will-change-transform"
        >
          {w}
          {idx < words.length - 1 ? "\u00A0" : ""}
        </span>
      ))}
    </Tag>
  );
}

/**
 * React-Bits Magnet micro-interaction: spring-damped magnetic pull on fine desktop pointers.
 */
export function MagneticPill({
  children,
  className = "",
  strength = 0.24,
}: {
  children: ReactNode;
  className?: string;
  strength?: number;
}) {
  const ref = useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || prefersReducedMotion()) return;
      if (typeof window === "undefined" || !window.matchMedia("(pointer: fine)").matches) return;

      const xTo = gsap.quickTo(el, "x", { duration: 0.35, ease: "power3.out" });
      const yTo = gsap.quickTo(el, "y", { duration: 0.35, ease: "power3.out" });

      const onMove = (e: PointerEvent) => {
        const rect = el.getBoundingClientRect();
        const relX = e.clientX - (rect.left + rect.width / 2);
        const relY = e.clientY - (rect.top + rect.height / 2);
        xTo(relX * strength);
        yTo(relY * strength);
      };

      const onLeave = () => {
        xTo(0);
        yTo(0);
      };

      el.addEventListener("pointermove", onMove);
      el.addEventListener("pointerleave", onLeave);
      return () => {
        el.removeEventListener("pointermove", onMove);
        el.removeEventListener("pointerleave", onLeave);
      };
    },
    { scope: ref, dependencies: [strength] }
  );

  return (
    <div ref={ref} className={`inline-block will-change-transform ${className}`}>
      {children}
    </div>
  );
}

/**
 * React-Bits SpotlightCard: zero-re-render GPU specular radial sheen following cursor coordinates.
 */
export function SpotlightCard({
  children,
  className = "",
  spotColor = "rgba(206, 228, 159, 0.16)",
}: {
  children: ReactNode;
  className?: string;
  spotColor?: string;
}) {
  const cardRef = useRef<HTMLDivElement | null>(null);

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--spot-x", `${e.clientX - rect.left}px`);
    el.style.setProperty("--spot-y", `${e.clientY - rect.top}px`);
    el.style.setProperty("--spot-op", "1");
  };

  const onPointerLeave = () => {
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty("--spot-op", "0");
  };

  return (
    <div
      ref={cardRef}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      className={`group/spot relative overflow-hidden ${className}`}
    >
      <div
        aria-hidden="true"
        style={{
          background: `radial-gradient(380px circle at var(--spot-x, 50%) var(--spot-y, 50%), ${spotColor}, transparent 65%)`,
          opacity: "var(--spot-op, 0)",
        }}
        className="pointer-events-none absolute inset-0 z-0 transition-opacity duration-300"
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}

/**
 * React-Bits Decrypted / Precision Scramble reveal triggered cleanly once on viewport enter via GSAP ScrollTrigger.
 */
export function ScrambleMetric({
  value,
  className = "",
}: {
  value: string;
  className?: string;
}) {
  const elRef = useRef<HTMLSpanElement | null>(null);
  const [shown, setShown] = useState(value);

  useGSAP(
    () => {
      const el = elRef.current;
      if (!el || prefersReducedMotion()) return;

      const glyphs = "0123456789+%→";
      let timer = 0;

      const st = ScrollTrigger.create({
        trigger: el,
        start: "top 90%",
        once: true,
        onEnter: () => {
          let frame = 0;
          const totalFrames = 14;
          timer = window.setInterval(() => {
            frame++;
            const lockedCount = Math.floor((frame / totalFrames) * value.length);
            const next = value
              .split("")
              .map((ch, idx) => {
                if (idx < lockedCount || ch === " " || ch === "." || ch === ",") return ch;
                return glyphs[Math.floor(Math.random() * glyphs.length)];
              })
              .join("");
            setShown(next);
            if (frame >= totalFrames) {
              window.clearInterval(timer);
              setShown(value);
            }
          }, 34);
        },
      });

      return () => {
        if (timer) window.clearInterval(timer);
        st.kill();
      };
    },
    { scope: elRef, dependencies: [value] }
  );

  return (
    <span ref={elRef} className={className}>
      {shown}
    </span>
  );
}

/**
 * Vanta.js WebGL Volumetric Fog Backdrop for dark architectural stages (dynamically loaded, cleaned up on unmount).
 */
export function VantaFogBackdrop({
  highlightColor = 0x9ab868,
  midtoneColor = 0x1a2824,
  lowlightColor = 0x0b0e12,
  baseColor = 0x111215,
  speed = 1.15,
  className = "",
}: {
  highlightColor?: number;
  midtoneColor?: number;
  lowlightColor?: number;
  baseColor?: number;
  speed?: number;
  className?: string;
}) {
  const hostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = hostRef.current;
    if (!el || typeof window === "undefined" || prefersReducedMotion()) return;

    let destroyed = false;
    let instance: { destroy: () => void } | null = null;

    (async () => {
      try {
        (window as unknown as { THREE?: typeof THREE }).THREE = THREE;
        const mod = await import("vanta/dist/vanta.fog.min");
        const VantaFog = mod.default;
        if (destroyed || !el) return;
        instance = VantaFog({
          el,
          THREE,
          mouseControls: true,
          touchControls: false,
          gyroControls: false,
          minHeight: 200,
          minWidth: 200,
          highlightColor,
          midtoneColor,
          lowlightColor,
          baseColor,
          blurFactor: 0.62,
          speed,
          zoom: 1.15,
        });
      } catch {
        // Fallback gradient surface already present underneath
      }
    })();

    return () => {
      destroyed = true;
      try {
        instance?.destroy();
      } catch {
        // ignore
      }
    };
  }, [highlightColor, midtoneColor, lowlightColor, baseColor, speed]);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 z-0 opacity-75 ${className}`}
    />
  );
}
