import { useEffect, useRef, type CSSProperties } from 'react';

/*
 * NeonBeam: a neon tube that switches on once and stays lit (React, CSS only, no libraries).
 * One self-contained file: copy it into any React 18+ project.
 *
 *   import NeonBeam from './NeonBeam';
 *   <main style={{ position: 'relative' }}>   // the beam fills its nearest positioned parent
 *     <NeonBeam />                            // tube along the top edge, light falling below
 *     ...page content...
 *   </main>
 *
 * Put it at the top of a positioned container that starts right under your header, so the
 * tube sits flush against the header's bottom edge. With the default z-index -1, give the
 * page wrapper `isolation: isolate` (Tailwind: `isolate`) so solid backgrounds don't hide it.
 *
 * On mount the tube draws out from the centre, flickers as it catches, and its light floods
 * down in a soft arch; then it stays lit (no loop). On a short container the arch fits and
 * fades out over its last `fade`, never ending in a hard edge. `waitFor` holds the switch-on
 * until an element (e.g. a loading screen) is removed, so people actually see it. Colours
 * are #rrggbb. Reduced motion: lit from the start.
 */

export interface NeonBeamProps {
  /** Main glow and the arch of light. */
  color?: string;
  /** The bright pink-white light right around the tube. */
  glowColor?: string;
  /** Where the arch fades out at the bottom. */
  deepColor?: string;
  /** Width of the tube (any CSS width). */
  width?: string;
  /** Width of the tube on phones (640px and below). */
  mobileWidth?: string;
  /** Height of the light below the tube. */
  lightHeight?: string;
  mobileLightHeight?: string;
  /** Tube thickness. */
  thickness?: string;
  /** The light fades out over this distance at the bottom of the container. */
  fade?: string;
  /** Wait until no element matches this selector (e.g. '#boot', a loading screen). */
  waitFor?: string;
  /** Milliseconds before it switches on (after `waitFor` clears, if set). */
  delay?: number;
  zIndex?: number;
  className?: string;
  style?: CSSProperties;
}

const DEFAULTS = {
  color: '#a66cf5',
  glowColor: '#f6a0ec',
  deepColor: '#5246d2',
  width: 'min(64rem, 90%)',
  mobileWidth: '92%',
  lightHeight: 'min(clamp(22rem, 78vh, 42rem), 100%)',
  mobileLightHeight: 'min(clamp(18rem, 60vh, 30rem), 100%)',
  thickness: '4px',
  fade: '8rem',
  delay: 450,
  zIndex: -1,
};

// `a` per cent of colour `c` over transparent: an rgba() from a CSS variable.
const alpha = (c: string, a: number) => `color-mix(in srgb, var(${c}) ${a}%, transparent)`;
const tint = (c: string, a: number) => `color-mix(in srgb, var(${c}) ${a}%, #fff)`;

// The only CSS it needs, added to the page once. Colours and sizes come in as variables.
const STYLE_ID = 'neon-beam-css';
const CSS = `
.nb-root {
  position: absolute; inset: 0; overflow: hidden; pointer-events: none;
  --nb-hot: color-mix(in srgb, var(--nb-glow) 55%, #b4205a);
  --nb-mid: color-mix(in srgb, var(--nb-color) 55%, var(--nb-deep));
  -webkit-mask-image: linear-gradient(to bottom, #000 calc(100% - var(--nb-fade)), transparent);
  mask-image: linear-gradient(to bottom, #000 calc(100% - var(--nb-fade)), transparent);
}
.nb-rig { position: absolute; inset: 0; width: var(--nb-width); margin-inline: auto; }
.nb-tube {
  position: absolute; top: 0; left: 0; right: 0; height: var(--nb-thickness); border-radius: 3px;
  background: linear-gradient(90deg, ${tint('--nb-glow', 45)}, ${tint('--nb-glow', 8)} 8%, #fff 50%, ${tint('--nb-glow', 8)} 92%, ${tint('--nb-glow', 45)});
  box-shadow:
    0 0 2px #fff,
    0 0 7px ${alpha('--nb-glow', 95)},
    0 0 16px ${alpha('--nb-hot', 80)},
    0 0 36px ${alpha('--nb-color', 75)},
    0 0 80px ${alpha('--nb-color', 55)},
    0 0 140px ${alpha('--nb-mid', 40)};
  opacity: 0; transform: scaleX(0);
}
/* Hot ends, where a real tube's electrodes glow brightest. */
.nb-tube::before, .nb-tube::after {
  content: ''; position: absolute; top: 50%; width: 4.5rem; height: 4.5rem; margin-top: -2.25rem; border-radius: 50%;
  background: radial-gradient(closest-side, ${alpha('--nb-glow', 55)}, ${alpha('--nb-color', 18)} 55%, transparent);
}
.nb-tube::before { left: -2.25rem; }
.nb-tube::after { right: -2.25rem; }
/* The light it casts: a bright core inside an arch that fades to the deep colour. */
.nb-cone {
  position: absolute; top: 2px; left: -8%; right: -8%; height: var(--nb-light);
  background:
    radial-gradient(ellipse 46% 54% at 50% 0%, ${alpha('--nb-core', 72)}, ${alpha('--nb-glow', 42)} 38%, transparent 76%),
    radial-gradient(ellipse 52% 100% at 50% 0%, ${alpha('--nb-color', 70)}, ${alpha('--nb-mid', 48)} 34%, ${alpha('--nb-deep', 26)} 60%, transparent 85%);
  opacity: 0; transform: scaleY(0); transform-origin: top;
  --nb-core: color-mix(in srgb, var(--nb-glow) 30%, #fff);
}
/* A brief surge of light round the tube as it catches; settles to a steady glow. */
.nb-halo {
  position: absolute; top: -3.25rem; left: -6%; right: -6%; height: 6.5rem; opacity: 0;
  background: radial-gradient(ellipse 50% 50% at 50% 50%, ${alpha('--nb-glow', 50)}, ${alpha('--nb-color', 20)} 55%, transparent 75%);
}
.nb-root.is-on .nb-tube { animation: nb-draw 0.75s cubic-bezier(0.16, 1, 0.3, 1) forwards, nb-flicker 0.5s linear 0.75s; }
.nb-root.is-on .nb-halo { animation: nb-surge 1.6s ease-out 1.05s forwards; }
.nb-root.is-on .nb-cone { animation: nb-flood 1.5s cubic-bezier(0.2, 0.7, 0.2, 1) 1.1s forwards; }
@keyframes nb-draw { from { opacity: 0.7; transform: scaleX(0); } to { opacity: 1; transform: scaleX(1); } }
@keyframes nb-flicker {
  0% { opacity: 1; } 12% { opacity: 0.2; } 22% { opacity: 1; } 34% { opacity: 0.35; }
  46% { opacity: 1; } 60% { opacity: 0.7; } 70%, 100% { opacity: 1; }
}
@keyframes nb-surge { 0% { opacity: 0; } 35% { opacity: 1; } 100% { opacity: 0.6; } }
@keyframes nb-flood { 0% { opacity: 0; transform: scaleY(0); } 30% { opacity: 1; } 100% { opacity: 1; transform: scaleY(1); } }
@media (max-width: 640px) {
  .nb-rig { width: var(--nb-width-sm); }
  .nb-cone { height: var(--nb-light-sm); }
}
@media (prefers-reduced-motion: reduce) {
  .nb-root.is-on .nb-tube, .nb-root.is-on .nb-cone { animation: none; opacity: 1; transform: none; }
  .nb-root.is-on .nb-halo { animation: none; opacity: 0.6; }
}
`;
const addStyles = () => {
  if (typeof document === 'undefined' || document.getElementById(STYLE_ID)) return;
  const el = document.createElement('style');
  el.id = STYLE_ID;
  el.textContent = CSS;
  document.head.appendChild(el);
};

export default function NeonBeam(props: NeonBeamProps) {
  const o = { ...DEFAULTS, ...props };
  const ref = useRef<HTMLDivElement>(null);
  addStyles();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const on = () => el.classList.add('is-on');
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      on();
      return;
    }
    let timer = 0;
    const blocked = () => !!o.waitFor && !!document.querySelector(o.waitFor);
    if (!blocked()) {
      timer = window.setTimeout(on, o.delay);
      return () => {
        clearTimeout(timer);
      };
    }
    // Wait for the loading screen (or whatever `waitFor` names) to go, then switch on.
    const watch = new MutationObserver(() => {
      if (blocked()) return;
      watch.disconnect();
      timer = window.setTimeout(on, Math.min(o.delay, 120));
    });
    watch.observe(document.body, { childList: true, subtree: true });
    return () => {
      watch.disconnect();
      clearTimeout(timer);
    };
    // Read once, on mount: it switches on a single time.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const vars = {
    '--nb-color': o.color,
    '--nb-glow': o.glowColor,
    '--nb-deep': o.deepColor,
    '--nb-width': o.width,
    '--nb-width-sm': o.mobileWidth,
    '--nb-light': o.lightHeight,
    '--nb-light-sm': o.mobileLightHeight,
    '--nb-thickness': o.thickness,
    '--nb-fade': o.fade,
    zIndex: o.zIndex,
  } as CSSProperties;

  return (
    <div ref={ref} className={'nb-root' + (o.className ? ' ' + o.className : '')} style={{ ...vars, ...o.style }} aria-hidden>
      <div className="nb-rig">
        <div className="nb-cone" />
        <div className="nb-halo" />
        <div className="nb-tube" />
      </div>
    </div>
  );
}
