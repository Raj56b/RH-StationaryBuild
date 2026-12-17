import { createElement, forwardRef, useEffect, useImperativeHandle, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react';
import { useLocation, type Location } from 'react-router-dom';
import { playSheets, prefersReducedMotion } from '../lib/curtain';
import { BrandMark } from './Brand';

/* ── Scroll reveal ───────────────────────────────────────── */

type RevealTag = 'div' | 'section' | 'li' | 'ul' | 'ol' | 'h2' | 'p' | 'article';

/** Fades and lifts its content in the first time it scrolls into view. */
export function Reveal({
  as = 'div',
  delay = 0,
  className,
  style,
  children,
  ...rest
}: { as?: RevealTag; delay?: number; className?: string; style?: CSSProperties; children?: ReactNode } & Record<string, unknown>) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!('IntersectionObserver' in window)) {
      el.classList.add('is-in');
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          el.classList.add('is-in');
          io.disconnect();
        }
      },
      { rootMargin: '0px 0px -8% 0px' },
    );
    io.observe(el);
    return () => {
      io.disconnect();
    };
  }, []);
  return createElement(as, { ref, className: `reveal ${className ?? ''}`, style: { ...style, ['--d' as string]: `${delay}ms` }, ...rest }, children);
}

/* ── Pointer light on glow buttons and spotlight cards ───── */

/** One document listener feeds --px / --py to whichever glow element is under the pointer. */
export function usePointerGlow() {
  useEffect(() => {
    // Glass cards also tilt towards the pointer (up to MAX degrees), and settle when it leaves.
    const MAX = 7;
    const still = prefersReducedMotion();
    let tilted: HTMLElement | null = null;
    const settle = () => {
      if (tilted) tilted.style.rotate = '';
      tilted = null;
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const target = e.target as Element | null;
      const glass = still ? null : (target?.closest?.('.glass.is-in') as HTMLElement | null);
      if (glass !== tilted) settle();
      const el = (target?.closest?.('.btn-glow, .card-spot, .glass') as HTMLElement | null) ?? null;
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--px', `${e.clientX - r.left}px`);
      el.style.setProperty('--py', `${e.clientY - r.top}px`);
      if (glass) {
        const g = glass === el ? r : glass.getBoundingClientRect();
        const nx = (e.clientX - g.left) / g.width - 0.5;
        const ny = (e.clientY - g.top) / g.height - 0.5;
        // Wide cards tilt less, so their far edges don't swing out.
        const k = Math.min(1, 420 / g.width);
        const rx = -ny * MAX * 2 * k;
        const ry = nx * MAX * 2 * k;
        const a = Math.hypot(rx, ry);
        glass.style.rotate = a < 0.05 ? '' : `${(rx / a).toFixed(3)} ${(ry / a).toFixed(3)} 0 ${a.toFixed(2)}deg`;
        tilted = glass;
      }
    };
    document.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', settle);
    return () => {
      document.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', settle);
    };
  }, []);
}

/* ── Spinner: a page turning in an open book ─────────────── */

export function BookSpinner({ className = 'h-8 w-12' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 32" className={className} aria-hidden fill="none" strokeWidth="1.6" strokeLinejoin="round">
      <style>{`
        @keyframes bk-flip { 0% { transform: scaleX(1); } 50% { transform: scaleX(0); fill: rgb(167 178 247 / 0.35); } 100% { transform: scaleX(-1); } }
        .bk-page { transform-origin: 24px 16px; animation: bk-flip 1.1s cubic-bezier(.6,0,.4,1) infinite; }
        @media (prefers-reduced-motion: reduce) { .bk-page { animation-duration: 3s !important; animation-iteration-count: infinite !important; } }
      `}</style>
      <path d="M24 7C18 4 10 4 3 6v21c7-2 15-2 21 1V7Z" stroke="#7d8cf0" fill="rgb(125 140 240 / 0.08)" />
      <path d="M24 7c6-3 14-3 21-1v21c-7-2-15-2-21 1V7Z" stroke="#7d8cf0" fill="rgb(125 140 240 / 0.08)" />
      <path className="bk-page" d="M24 7c6-3 14-3 21-1v21c-7-2-15-2-21 1V7Z" stroke="#a7b2f7" fill="rgb(167 178 247 / 0.15)" />
    </svg>
  );
}

/* ── Page transition curtain ─────────────────────────────── */

export interface CurtainHandle {
  cover: () => Promise<void>;
  reveal: () => Promise<void>;
}

export const RouteCurtain = forwardRef<CurtainHandle>(function RouteCurtain(_, ref) {
  const kraft = useRef<SVGPathElement>(null);
  const night = useRef<SVGPathElement>(null);
  const [state, setState] = useState<'idle' | 'covering' | 'covered' | 'revealing'>('idle');

  useImperativeHandle(ref, () => ({
    async cover() {
      setState('covering');
      await playSheets([kraft.current!, night.current!], 'cover', 380, 70);
      setState('covered');
    },
    async reveal() {
      setState('revealing');
      await playSheets([night.current!, kraft.current!], 'reveal', 480, 80);
      setState('idle');
    },
  }));

  return (
    <div className="no-print pointer-events-none fixed inset-0 z-[60]" aria-hidden style={{ visibility: state === 'idle' ? 'hidden' : 'visible' }}>
      <svg className="absolute inset-0 size-full" viewBox="0 0 100 100" preserveAspectRatio="none">
        <defs>
          <linearGradient id="curtain-night" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#0d1129" />
            <stop offset="1" stopColor="#05060d" />
          </linearGradient>
        </defs>
        <path ref={kraft} fill="#b5875a" d="M0 100 H100 V100 H0 Z" />
        <path ref={night} fill="url(#curtain-night)" d="M0 100 H100 V100 H0 Z" />
      </svg>
      <div
        className="absolute inset-0 flex items-center justify-center transition-[opacity,transform] duration-300"
        style={{
          opacity: state === 'covering' || state === 'covered' ? 1 : 0,
          transform: state === 'covering' || state === 'covered' ? 'none' : 'translateY(-8px) scale(0.96)',
          transitionDelay: state === 'covering' ? '180ms' : '0ms',
        }}
      >
        <BrandMark className="size-14" />
      </div>
    </div>
  );
});

/**
 * Holds back a route change until the curtain has covered the old page, then swaps
 * and lifts the curtain. Same-path changes (search or hash only) swap at once, and so
 * does everything under reduced motion.
 */
export function useCurtainLocation(curtain: RefObject<CurtainHandle | null>) {
  const location = useLocation();
  const [shown, setShown] = useState<Location>(location);
  const phase = useRef<'idle' | 'cover' | 'reveal'>('idle');
  const latest = useRef(location);
  latest.current = location;
  const shownPath = useRef(location.pathname);

  useEffect(() => {
    const c = curtain.current;
    if (location.pathname === shownPath.current || !c || prefersReducedMotion() || phase.current === 'reveal') {
      if (phase.current !== 'cover') {
        shownPath.current = location.pathname;
        setShown(location);
      }
      return;
    }
    if (phase.current === 'cover') return; // the swap below picks up the newest location
    phase.current = 'cover';
    c.cover().then(() => {
      shownPath.current = latest.current.pathname;
      setShown(latest.current);
      phase.current = 'reveal';
      // Two frames: let the new page paint under the sheet before it lifts.
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          c.reveal().then(() => {
            phase.current = 'idle';
          });
        }),
      );
    });
  }, [location, curtain]);

  return shown;
}

/* ── Boot loader (markup lives in index.html so it paints before React) ── */

export function dismissBootLoader() {
  const boot = document.getElementById('boot');
  if (!boot) return;
  const minShown = 1250; // the logo finishes drawing at about 1.2 s
  const wait = Math.max(0, minShown - performance.now());
  const fonts = (document as Document & { fonts?: FontFaceSet }).fonts?.ready ?? Promise.resolve();
  Promise.all([fonts, new Promise((r) => setTimeout(r, prefersReducedMotion() ? 0 : wait))]).then(async () => {
    if (prefersReducedMotion()) {
      boot.style.transition = 'opacity .25s';
      boot.style.opacity = '0';
      setTimeout(() => boot.remove(), 300);
      return;
    }
    boot.classList.add('boot-out');
    const night = boot.querySelector<SVGPathElement>('#boot-night');
    const kraft = boot.querySelector<SVGPathElement>('#boot-kraft');
    await new Promise((r) => setTimeout(r, 260));
    if (night && kraft) await playSheets([night, kraft], 'reveal', 650, 110);
    boot.remove();
  });
}
