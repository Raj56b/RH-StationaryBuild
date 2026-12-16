/**
 * The SVG "cover sheet" used by the boot loader and page transitions.
 * Two full-screen paths (kraft paper under a night sheet) slide up with a curved edge,
 * like a book cover being folded over and lifted away. Paths use a 0–100 viewBox with
 * preserveAspectRatio="none", so they stretch to any screen.
 */

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const BULGE = 20;

/** Sheet rising from the bottom; p = 0 (hidden) … 1 (covers the screen). */
export function coverPath(p: number) {
  const e = 100 - 100 * p;
  const b = BULGE * Math.sin(Math.PI * p);
  return `M0 ${e} Q50 ${e - b} 100 ${e} V100 H0 Z`;
}

/** Sheet leaving through the top; q = 0 (covers the screen) … 1 (gone). */
export function revealPath(q: number) {
  const e = 100 - 100 * q;
  const b = BULGE * Math.sin(Math.PI * q);
  return `M0 0 H100 V${e} Q50 ${e - b} 0 ${e} Z`;
}

/** Runs frame(t) with an eased t from 0 to 1 over ms, after delay ms. */
export function tween(ms: number, frame: (t: number) => void, delay = 0) {
  return new Promise<void>((resolve) => {
    let start = 0;
    const step = (now: number) => {
      if (!start) start = now + delay;
      const raw = Math.min(1, Math.max(0, (now - start) / ms));
      frame(easeInOut(raw));
      if (raw < 1) requestAnimationFrame(step);
      else resolve();
    };
    requestAnimationFrame(step);
  });
}

/** Animate the two sheets: the first path in `paths` leads, the next follow `lag` ms later. */
export function playSheets(paths: SVGPathElement[], kind: 'cover' | 'reveal', ms: number, lag: number) {
  const shape = kind === 'cover' ? coverPath : revealPath;
  return Promise.all(paths.map((p, i) => tween(ms, (t) => p.setAttribute('d', shape(t)), i * lag))).then(() => undefined);
}

/* Sideways sheets for the order steps: enter from the right, leave to the left
   (mirror the SVG group to go the other way). */

/** Sheet sliding in from the right; p = 0 (hidden) … 1 (covers). */
export function coverPathX(p: number) {
  const e = 100 - 100 * p;
  const b = BULGE * Math.sin(Math.PI * p);
  return `M${e} 0 Q${e - b} 50 ${e} 100 H100 V0 Z`;
}

/** Sheet leaving to the left; q = 0 (covers) … 1 (gone). */
export function revealPathX(q: number) {
  const e = 100 - 100 * q;
  const b = BULGE * Math.sin(Math.PI * q);
  return `M0 0 H${e} Q${e - b} 50 ${e} 100 H0 Z`;
}

export function playSheetsX(paths: SVGPathElement[], kind: 'cover' | 'reveal', ms: number, lag: number) {
  const shape = kind === 'cover' ? coverPathX : revealPathX;
  return Promise.all(paths.map((p, i) => tween(ms, (t) => p.setAttribute('d', shape(t)), i * lag))).then(() => undefined);
}
