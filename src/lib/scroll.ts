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

let activeScrollLocks = 0;
let savedScrollY = 0;
let savedStyles: {
  htmlOverflow: string;
  htmlOverscroll: string;
  bodyOverflow: string;
  bodyPosition: string;
  bodyTop: string;
  bodyLeft: string;
  bodyRight: string;
  bodyWidth: string;
} | null = null;

/**
 * Locks background viewport scrolling reliably on both desktop (Lenis + native wheel)
 * and mobile (touch/overscroll) using a fixed-body anchor while preserving exact scrollY.
 */
export function acquireScrollLock(): () => void {
  if (typeof window === "undefined") return () => {};

  if (activeScrollLocks === 0) {
    savedScrollY = window.scrollY;
    savedStyles = {
      htmlOverflow: document.documentElement.style.overflow,
      htmlOverscroll: document.documentElement.style.overscrollBehavior,
      bodyOverflow: document.body.style.overflow,
      bodyPosition: document.body.style.position,
      bodyTop: document.body.style.top,
      bodyLeft: document.body.style.left,
      bodyRight: document.body.style.right,
      bodyWidth: document.body.style.width,
    };

    window.dispatchEvent(new CustomEvent("sakthi-scroll-lock", { detail: { locked: true } }));

    document.documentElement.style.overflow = "hidden";
    document.documentElement.style.overscrollBehavior = "none";
    document.body.style.overflow = "hidden";
    document.body.style.position = "fixed";
    document.body.style.top = `-${savedScrollY}px`;
    document.body.style.left = "0";
    document.body.style.right = "0";
    document.body.style.width = "100%";
  }

  activeScrollLocks += 1;
  let released = false;

  return () => {
    if (released) return;
    released = true;
    activeScrollLocks = Math.max(0, activeScrollLocks - 1);
    if (activeScrollLocks > 0 || !savedStyles) return;

    const restoreY = savedScrollY;
    const prev = savedStyles;
    savedStyles = null;

    document.documentElement.style.overflow = prev.htmlOverflow;
    document.documentElement.style.overscrollBehavior = prev.htmlOverscroll;
    document.body.style.overflow = prev.bodyOverflow;
    document.body.style.position = prev.bodyPosition;
    document.body.style.top = prev.bodyTop;
    document.body.style.left = prev.bodyLeft;
    document.body.style.right = prev.bodyRight;
    document.body.style.width = prev.bodyWidth;

    window.scrollTo(0, restoreY);
    requestAnimationFrame(() => {
      window.dispatchEvent(new CustomEvent("sakthi-scroll-lock", { detail: { locked: false } }));
    });
  };
}
