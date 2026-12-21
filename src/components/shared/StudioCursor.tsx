"use client";

import { useEffect, useRef } from "react";

type CursorMode = "default" | "object" | "clickable";

const CLICKABLE_SELECTOR =
  'a, button, [role="button"], select, summary, label[for], .cursor-pointer, [data-cursor="clickable"]';
const OBJECT_SELECTOR =
  'h1, h2, h3, img, svg, article, [data-cursor="invert"]';
const TEXT_INPUT_SELECTOR = 'input, textarea, [contenteditable="true"]';

/**
 * Custom UI/UX Studio Cursor (100% GPU-composited translate3d + scale, zero layout thrash):
 * - Default: glowing frosted optical glass ring + bright lime core dot
 * - Crossing UI objects/headings/cards: smooth 46px negative inversion lens (mix-blend-difference)
 * - Hovering clickables: bold 62px magnetic negative X-ray lens + luminous outer halo
 */
export function StudioCursor() {
  const haloRef = useRef<HTMLDivElement | null>(null);
  const outerRef = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    const halo = haloRef.current;
    const outer = outerRef.current;
    const dot = dotRef.current;
    if (!halo || !outer || !dot) return;

    document.documentElement.classList.add("has-studio-cursor");

    let mx = -200;
    let my = -200;
    let hx = -200;
    let hy = -200;
    let ox = -200;
    let oy = -200;
    let dx = -200;
    let dy = -200;
    let haloScale = 0.56;
    let outerScale = 0.5;
    let visible = false;
    let pressed = false;
    let mode: CursorMode = "default";
    let isTextInput = false;
    let prevAppliedKey = "";
    let raf = 0;
    let lastNow = performance.now();

    const applyVisualState = () => {
      const key = `${visible ? 1 : 0}|${isTextInput ? 1 : 0}|${mode}`;
      if (key === prevAppliedKey) return;
      prevAppliedKey = key;

      if (!visible || isTextInput) {
        halo.style.opacity = "0";
        outer.style.opacity = "0";
        dot.style.opacity = "0";
        return;
      }

      halo.style.opacity = "1";
      outer.style.opacity = "1";
      dot.style.opacity = mode === "default" ? "1" : "0";

      if (mode === "clickable") {
        outer.style.mixBlendMode = "difference";
        outer.style.background = "#FFFFFF";
        outer.style.borderColor = "#FFFFFF";
        outer.style.boxShadow = "none";

        halo.style.borderColor = "rgba(206, 228, 159, 0.72)";
        halo.style.boxShadow = "0 0 22px rgba(206, 228, 159, 0.34)";
      } else if (mode === "object") {
        outer.style.mixBlendMode = "difference";
        outer.style.background = "#FFFFFF";
        outer.style.borderColor = "#FFFFFF";
        outer.style.boxShadow = "none";

        halo.style.borderColor = "rgba(255, 255, 255, 0.42)";
        halo.style.boxShadow = "0 0 14px rgba(255, 255, 255, 0.16)";
      } else {
        outer.style.mixBlendMode = "normal";
        outer.style.background =
          "radial-gradient(circle at 32% 28%, rgba(255, 255, 255, 0.44), rgba(255, 255, 255, 0.12) 58%, rgba(206, 228, 159, 0.14) 100%)";
        outer.style.borderColor = "rgba(255, 255, 255, 0.86)";
        outer.style.boxShadow =
          "0 0 18px rgba(206, 228, 159, 0.28), inset 0 1.5px 3px rgba(255, 255, 255, 0.85)";

        halo.style.borderColor = "rgba(206, 228, 159, 0.48)";
        halo.style.boxShadow = "0 0 16px rgba(206, 228, 159, 0.22)";
      }
    };

    const detectTarget = (target: EventTarget | null) => {
      const el = target instanceof Element ? target : null;
      if (!el) {
        mode = "default";
        isTextInput = false;
        applyVisualState();
        return;
      }
      isTextInput = Boolean(el.closest(TEXT_INPUT_SELECTOR));
      if (el.closest(CLICKABLE_SELECTOR)) {
        mode = "clickable";
      } else if (el.closest(OBJECT_SELECTOR)) {
        mode = "object";
      } else {
        mode = "default";
      }
      applyVisualState();
    };

    const onMove = (e: PointerEvent) => {
      mx = e.clientX;
      my = e.clientY;
      if (!visible) {
        visible = true;
        hx = mx;
        hy = my;
        ox = mx;
        oy = my;
        dx = mx;
        dy = my;
      }
      detectTarget(e.target);
    };

    const onDown = () => {
      pressed = true;
    };

    const onUp = () => {
      pressed = false;
    };

    const onLeave = () => {
      visible = false;
      applyVisualState();
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    window.addEventListener("blur", onLeave);

    const tick = (now: number) => {
      const dt = Math.min((now - lastNow) * 0.001, 0.05);
      lastNow = now;

      // Frame-rate-independent silky damping (identical feel at 60Hz, 120Hz, 144Hz)
      const kHalo = 1 - Math.exp(-15 * dt);
      const kOuter = 1 - Math.exp(-26 * dt);
      const kDot = 1 - Math.exp(-44 * dt);
      const kScale = 1 - Math.exp(-18 * dt);

      hx += (mx - hx) * kHalo;
      hy += (my - hy) * kHalo;
      ox += (mx - ox) * kOuter;
      oy += (my - oy) * kOuter;
      dx += (mx - dx) * kDot;
      dy += (my - dy) * kDot;

      const targetOuterScale = (mode === "clickable" ? 1.0 : mode === "object" ? 0.74 : 0.50) * (pressed ? 0.84 : 1);
      const targetHaloScale = (mode === "clickable" ? 1.0 : mode === "object" ? 0.76 : 0.56) * (pressed ? 0.88 : 1);
      outerScale += (targetOuterScale - outerScale) * kScale;
      haloScale += (targetHaloScale - haloScale) * kScale;

      halo.style.transform = `translate3d(${(hx - 38).toFixed(2)}px, ${(hy - 38).toFixed(2)}px, 0) scale(${haloScale.toFixed(3)})`;
      outer.style.transform = `translate3d(${(ox - 31).toFixed(2)}px, ${(oy - 31).toFixed(2)}px, 0) scale(${outerScale.toFixed(3)})`;
      dot.style.transform = `translate3d(${(dx - 3.5).toFixed(2)}px, ${(dy - 3.5).toFixed(2)}px, 0) scale(${pressed ? 1.35 : 1})`;

      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      document.documentElement.classList.remove("has-studio-cursor");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("blur", onLeave);
    };
  }, []);

  return (
    <>
      <div
        ref={haloRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[139] hidden h-[76px] w-[76px] rounded-full border transition-opacity duration-150 will-change-transform md:block"
        style={{ opacity: 0 }}
      />
      <div
        ref={outerRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[140] hidden h-[62px] w-[62px] rounded-full border transition-opacity duration-150 will-change-transform md:block"
        style={{ opacity: 0 }}
      />
      <div
        ref={dotRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[141] hidden h-[7px] w-[7px] rounded-full bg-[#CEE49F] shadow-[0_0_12px_rgba(206,228,159,0.95)] ring-1 ring-black/35 transition-opacity duration-150 will-change-transform md:block"
        style={{ opacity: 0 }}
      />
    </>
  );
}
