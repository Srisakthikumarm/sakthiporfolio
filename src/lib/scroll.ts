/**
 * Smoothly scrolls from current Y back up to top (y = 0) through the scene choreography:
 * uses Lenis on desktop when active, or an interruptible eased rAF scroll on mobile touchscreens.
 */
export function scrollToTopSmooth(durationMs = 1550) {
  if (typeof window === "undefined") return;
  const startY = window.scrollY;
  if (startY <= 2) return;

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    window.scrollTo({ top: 0, behavior: "auto" });
    return;
  }

  // Let Lenis handle desktop smooth scroll-back when active
  const evt = new CustomEvent("sakthi-scroll-top", { cancelable: true, detail: { durationMs } });
  if (!window.dispatchEvent(evt)) {
    return;
  }

  let raf = 0;
  let cancelled = false;
  const cancel = () => {
    cancelled = true;
    if (raf) cancelAnimationFrame(raf);
    window.removeEventListener("touchstart", cancel);
    window.removeEventListener("wheel", cancel);
  };
  window.addEventListener("touchstart", cancel, { passive: true, once: true });
  window.addEventListener("wheel", cancel, { passive: true, once: true });

  const startTime = performance.now();
  const easeInOutCubic = (t: number) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  const step = (now: number) => {
    if (cancelled) return;
    const progress = Math.min(1, (now - startTime) / durationMs);
    const y = Math.round(startY * (1 - easeInOutCubic(progress)));
    window.scrollTo(0, y);
    if (progress < 1) {
      raf = requestAnimationFrame(step);
    } else {
      cancel();
    }
  };
  raf = requestAnimationFrame(step);
}
