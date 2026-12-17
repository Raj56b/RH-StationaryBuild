import { createElement, useEffect, useRef, type CSSProperties, type ElementType, type ReactNode } from 'react';

/*
 * AuroraGlass: dark frosted glass cards with a glowing rim and an aurora flowing down from the
 * top edge (React; CSS + a little SVG, no libraries). One self-contained file: copy it into any
 * React 18+ project.
 *
 *   import AuroraGlass, { applyAuroraGlass } from './AuroraGlass';
 *
 *   <AuroraGlass style={{ padding: 24 }}>…</AuroraGlass>         // a new card
 *   useEffect(() => applyAuroraGlass('.my-card'), []);           // or: cards already in your markup
 *
 * What it draws, on each card:
 *  - Frost: a dark tint over a light backdrop blur, a hairline rim, a faint glow and a soft shadow.
 *  - Rim light: one arc of colour on the top edge (a crisp 1.5px line, plus a soft band inside it
 *    run through an SVG noise filter so its lower edge drips like liquid). Still at rest.
 *  - Aurora: soft vertical rays hanging from the top edge in curtains of uneven depth, with light
 *    sliding slowly down them (transform-only animation, runs on the compositor).
 *  - Hover: the card lifts a little, a soft light follows the pointer, one light sweep, and the
 *    rim light flows anticlockwise round the frame to the bottom edge (top → left → bottom) while
 *    the aurora fades; both come back when the pointer leaves.
 *  - Refraction (Chromium desktop only): the backdrop bends along the rounded edge like a lens,
 *    via a per-card SVG displacement filter in backdrop-filter. Other browsers keep the frost.
 *
 * Needs something busy behind it (an image, gradient or animated background), or there is
 * nothing to frost. Reduced motion: no flow, lift or sweep; the aurora stands still. Reduced
 * transparency: a solid card. The CSS goes into `@layer components`, so your own unlayered CSS
 * and Tailwind utilities win over it.
 */

export interface AuroraGlassOptions {
  /** Main light colour (violet). Any CSS colour. */
  color?: string;
  /** Second light colour (teal). */
  color2?: string;
  /** Third light colour (indigo). */
  color3?: string;
  /** The glass tint. */
  tint?: string;
  /** How much of the tint covers the backdrop, 0…1. */
  tintOpacity?: number;
  /** Backdrop blur, px (`mobileBlur` at 640px and below). */
  blur?: number;
  mobileBlur?: number;
  /** Show the aurora rays. */
  aurora?: boolean;
  /** How far down the aurora reaches (any CSS height). */
  auroraHeight?: string;
  /** Aurora speed: 1 normal, 2 twice as fast. */
  speed?: number;
  /** On hover, flow the rim light round to the bottom edge. */
  flow?: boolean;
  /** Seconds the hover flow takes. */
  flowDuration?: number;
  /** Lift the card a little on hover. */
  lift?: boolean;
  /** Refraction along the edge (Chromium desktop only). */
  refraction?: boolean;
  /** Width of the refracting rim, px. */
  bevel?: number;
  /** How far the rim bends the backdrop, px. */
  strength?: number;
  /** Backdrop blur before it is bent, px (used instead of `blur` where refraction runs). */
  refractionBlur?: number;
}

const DEFAULTS: Required<AuroraGlassOptions> = {
  color: '#965af5',
  color2: '#28bec8',
  color3: '#5263e0',
  tint: '#090914',
  tintOpacity: 0.5,
  blur: 9,
  mobileBlur: 8,
  aurora: true,
  auroraHeight: 'min(10rem, 60%)',
  speed: 1,
  flow: true,
  flowDuration: 2.4,
  lift: true,
  refraction: true,
  bevel: 30,
  strength: 100,
  refractionBlur: 5,
};

// `p` per cent of colour variable `v` over transparent.
const a = (v: string, p: number) => `color-mix(in srgb, var(${v}) ${p}%, transparent)`;
const black = (p: number) => `rgb(0 0 0 / ${p})`;

const EDGE_BAND = (dir: string) =>
  `linear-gradient(${dir}, ${black(0.9)} 16px, ${black(0.35)} calc(16px + var(--ag-band) * 0.35), transparent calc(16px + var(--ag-band)), transparent calc(100% - 16px - var(--ag-band)), ${black(0.35)} calc(100% - 16px - var(--ag-band) * 0.35), ${black(0.9)} calc(100% - 16px))`;
const LOBES = [
  `radial-gradient(20% 95% at 10% 0, ${black(0.9)}, transparent)`,
  `radial-gradient(16% 55% at 31% 0, ${black(0.8)}, transparent)`,
  `radial-gradient(24% 100% at 55% 0, ${black(0.85)}, transparent)`,
  `radial-gradient(14% 50% at 76% 0, ${black(0.8)}, transparent)`,
  `radial-gradient(20% 80% at 94% 0, ${black(0.9)}, transparent)`,
  `linear-gradient(to bottom, ${black(0.6)}, transparent 30%)`,
];
const RAYS_A = [
  `repeating-linear-gradient(90deg, transparent 0, ${black(0.6)} 9px, transparent 19px, transparent 31px)`,
  `repeating-linear-gradient(90deg, transparent 0, ${black(0.5)} 22px, transparent 41px, transparent 59px)`,
  `repeating-linear-gradient(90deg, transparent 0, ${black(0.4)} 38px, transparent 80px, transparent 103px)`,
];
const RAYS_B = [
  `repeating-linear-gradient(90deg, transparent 0, ${black(0.55)} 14px, transparent 27px, transparent 44px)`,
  `repeating-linear-gradient(90deg, transparent 0, ${black(0.45)} 30px, transparent 57px, transparent 71px)`,
];
// Several mask layers added together (standard and -webkit- spelling).
const masks = (layers: string[]) =>
  `-webkit-mask: ${layers.join(', ')}; -webkit-mask-composite: source-over; mask: ${layers.join(' add, ')};`;
const RING = `-webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite: xor; mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0);`;
const EASE = 'cubic-bezier(0.16, 1, 0.3, 1)';

const STYLE_ID = 'aurora-glass-css';
const CSS = `
@property --ag-hot { syntax: '<number>'; inherits: true; initial-value: 0; }
@property --ag-a { syntax: '<angle>'; inherits: true; initial-value: 0deg; }
@layer components {
.ag {
  --ag-blur: var(--ag-blur-d, 9px);
  /* The light: one conic arc centred at angle --ag-a (0 = the top edge), transparent elsewhere.
     Its centre is nudged off the pixel grid: a pixel dead on the centre line drew a 1px seam. */
  --ag-arc: conic-gradient(from calc(var(--ag-a) - 180deg) at calc(50% + 0.37px) calc(50% + 0.37px),
    transparent 0%, ${a('--ag-c2', 0)} 18%, ${a('--ag-c2', 60)} 29%, ${a('--ag-c1', 100)} 38%, ${a('--ag-c3', 90)} 46%,
    ${a('--ag-c2', 95)} 54%, ${a('--ag-c1', 90)} 62%, ${a('--ag-c2', 65)} 71%, ${a('--ag-c3', 0)} 82%, transparent 100%);
  position: relative;
  isolation: isolate;
  background-color: var(--ag-bg);
  background-image: linear-gradient(165deg, rgb(255 255 255 / 0.06), rgb(255 255 255 / 0.015) 45%, rgb(255 255 255 / 0.03));
  -webkit-backdrop-filter: blur(var(--ag-blur)) saturate(160%) brightness(0.85);
  backdrop-filter: blur(var(--ag-blur)) saturate(160%) brightness(0.85);
  box-shadow:
    inset 0 0 0 1px rgb(255 255 255 / 0.07),
    inset 0 1px 1px rgb(255 255 255 / 0.12),
    0 0 24px -6px ${a('--ag-c1', 25)},
    0 24px 50px -24px rgb(0 0 0 / 0.6);
  transition:
    translate 0.5s ${EASE},
    --ag-hot 0.45s ease,
    --ag-a var(--ag-flow-t, 2.4s) cubic-bezier(0.45, 0, 0.2, 1);
}
/* The crisp rim, above the content (it is only 1.5px wide). */
.ag::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 2;
  width: auto;
  aspect-ratio: auto;
  filter: none;
  padding: 1.5px;
  border-radius: inherit;
  pointer-events: none;
  background:
    radial-gradient(10rem circle at var(--ag-px, 50%) var(--ag-py, 0%), rgb(255 235 250 / calc(var(--ag-hot) * 0.6)), transparent 70%),
    var(--ag-arc),
    linear-gradient(rgb(255 255 255 / 0.06), rgb(255 255 255 / 0.06));
  ${RING}
  mix-blend-mode: screen;
}
/* The soft glow inside the rim: a box 16px bigger than the card (so the drips can pull light
   from beyond the edge), a band inside each edge, run through the drip filter, clipped back. */
.ag-light {
  --ag-band: 30px;
  position: absolute;
  inset: -16px;
  z-index: -1;
  pointer-events: none;
  clip-path: inset(16px round var(--ag-r, 1.5rem));
  mix-blend-mode: screen;
}
.ag-light > span {
  position: absolute;
  inset: 0;
  background: var(--ag-arc);
  ${masks([EDGE_BAND('to bottom'), EDGE_BAND('to right')])}
}
/* Aurora: two layers of rays (a mask of vertical stripes, which a downward slide leaves
   unchanged), each a strip of light bands sliding down; hung in lobes of uneven depth. */
.ag-aurora {
  position: absolute;
  inset: 0 0 auto 0;
  height: var(--ag-aurora-h, min(10rem, 60%));
  z-index: -1;
  overflow: hidden;
  border-radius: inherit;
  pointer-events: none;
  mix-blend-mode: screen;
  ${masks(LOBES)}
  transition: opacity 0.9s ease calc(var(--ag-flow-t, 2.4s) * 0.66);
}
.ag:nth-child(even) > .ag-aurora {
  scale: -1 1;
}
.ag-aurora > span {
  position: absolute;
  inset: auto 0 0 0;
  height: calc(100% + 160px);
  will-change: transform;
  background:
    repeating-linear-gradient(to bottom, ${black(0.92)} 0, ${black(0.92)} 50px, ${black(0.15)} 110px, ${black(0.92)} 160px),
    linear-gradient(90deg, ${a('--ag-c1', 90)} 0%, ${a('--ag-c2', 85)} 30%, ${a('--ag-c3', 90)} 55%, ${a('--ag-c1', 90)} 78%, ${a('--ag-c2', 80)} 100%);
  ${masks(RAYS_A)}
  animation: ag-aurora-a calc(7s / var(--ag-speed, 1)) linear infinite;
  animation-delay: calc(var(--ag-i, 0) * -1.7s);
}
.ag-aurora > span + span {
  height: calc(100% + 110px);
  background:
    repeating-linear-gradient(to bottom, ${black(0.92)} 0, ${black(0.92)} 30px, ${black(0.2)} 70px, ${black(0.92)} 110px),
    linear-gradient(90deg, ${a('--ag-c2', 80)} 0%, ${a('--ag-c1', 90)} 25%, ${a('--ag-c2', 85)} 50%, ${a('--ag-c3', 90)} 75%, ${a('--ag-c1', 85)} 100%);
  ${masks(RAYS_B)}
  animation: ag-aurora-b calc(5.3s / var(--ag-speed, 1)) linear infinite;
  animation-delay: calc(var(--ag-i, 0) * -0.9s - 2s);
}
@keyframes ag-aurora-a { to { transform: translateY(160px); } }
@keyframes ag-aurora-b { to { transform: translateY(110px); } }
/* Pointer light and the one-off sweep on hover. */
.ag::after {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  border-radius: inherit;
  pointer-events: none;
  opacity: 1;
  background:
    radial-gradient(24rem circle at var(--ag-px, 50%) var(--ag-py, 50%), rgb(255 255 255 / calc(var(--ag-hot) * 0.07)), transparent 60%),
    linear-gradient(105deg, transparent 40%, rgb(255 255 255 / 0.07) 47%, rgb(255 255 255 / 0.02) 52%, transparent 58%);
  background-repeat: no-repeat;
  background-size: 100% 100%, 260% 100%;
  background-position: 0 0, 100% 0;
}
.ag:hover {
  --ag-hot: 1;
  --ag-a: -180deg;
  translate: 0 -3px;
}
.ag.ag-noflow:hover { --ag-a: 0deg; }
.ag.ag-nolift:hover { translate: none; }
.ag:not(.ag-noflow):hover > .ag-aurora {
  opacity: 0;
  transition: opacity 0.4s ease;
}
.ag:hover::after {
  background-position: 0 0, 0% 0;
  transition: background-position 1.3s ${EASE};
}
@media (max-width: 640px) {
  .ag { --ag-blur: var(--ag-blur-m, 8px); }
}
@media (prefers-reduced-motion: reduce) {
  .ag:hover { translate: none; --ag-a: 0deg; }
  .ag:hover::after { transition: none; }
  .ag-aurora > span { animation: none; }
  .ag:hover > .ag-aurora { opacity: 1; }
}
@media (prefers-reduced-transparency: reduce) {
  .ag-light, .ag-aurora { display: none; }
  .ag { background-color: var(--ag-solid); -webkit-backdrop-filter: none; backdrop-filter: none; }
}
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .ag { background-color: var(--ag-solid); }
}
}
`;

const NS = 'http://www.w3.org/2000/svg';
let uid = 0;
let count = 0;
let svg: SVGSVGElement | null = null;
let users = 0;
const DRIPS: string[] = [];

function ensureCss() {
  if (typeof document === 'undefined' || document.getElementById(STYLE_ID)) return;
  const el = document.createElement('style');
  el.id = STYLE_ID;
  el.textContent = CSS;
  document.head.appendChild(el);
}
// In the page before the first card paints.
ensureCss();

// One hidden <svg> for the page: three drip filters (different noise seeds) and the refraction filters.
function useSvg(): SVGSVGElement {
  users++;
  if (svg) return svg;
  svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('width', '0');
  svg.setAttribute('height', '0');
  svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
  DRIPS.length = 0;
  [3, 11, 27].forEach((seed) => {
    const id = `ag-drip-${++uid}`;
    // Noise that changes fast across and slowly downwards: light is pulled up to 15px up or down
    // (red) and a little sideways (green), so the glow band's inner edge drips.
    svg!.insertAdjacentHTML(
      'beforeend',
      `<filter id="${id}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">` +
        `<feTurbulence type="fractalNoise" baseFrequency="0.045 0.012" numOctaves="2" seed="${seed}" result="n"/>` +
        `<feComponentTransfer in="n" result="m"><feFuncR type="linear" slope="1" intercept="0"/><feFuncG type="linear" slope="0.25" intercept="0.375"/></feComponentTransfer>` +
        `<feDisplacementMap in="SourceGraphic" in2="m" scale="30" xChannelSelector="G" yChannelSelector="R"/>` +
        `</filter>`,
    );
    DRIPS.push(id);
  });
  document.body.appendChild(svg);
  return svg;
}
function releaseSvg() {
  if (--users > 0 || !svg) return;
  svg.remove();
  svg = null;
}

/** Refraction runs only in Chromium, on desktop-sized screens with a mouse, without reduced motion/transparency. */
export function refractionSupported(): boolean {
  if (typeof window === 'undefined') return false;
  const brands = (navigator as Navigator & { userAgentData?: { brands?: { brand: string }[] } }).userAgentData?.brands;
  const mq = (q: string) => !!window.matchMedia?.(q).matches;
  return (
    !!brands?.some((b) => b.brand === 'Chromium') &&
    mq('(hover: hover) and (pointer: fine) and (min-width: 768px)') &&
    !mq('(prefers-reduced-motion: reduce)') &&
    !mq('(prefers-reduced-transparency: reduce)')
  );
}

/** Displacement map for a w×h box with corner radius r: R/G = 0.5 + inward pull near the rim. */
function drawMap(w: number, h: number, r: number, bevel: number): string {
  const k = 0.5; // map resolution (the filter stretches it back up)
  // Drawn with a margin, then blurred and cropped: the blur smooths the seam where the pull turns
  // from one edge to the next inside a corner, and the margin keeps the rim at full strength.
  const pad = Math.round(bevel * 0.5);
  const mw = Math.max(2, Math.round((w + pad * 2) * k));
  const mh = Math.max(2, Math.round((h + pad * 2) * k));
  const c = document.createElement('canvas');
  c.width = mw;
  c.height = mh;
  const ctx = c.getContext('2d')!;
  const img = ctx.createImageData(mw, mh);
  const d = img.data;
  const hx = w / 2;
  const hy = h / 2;
  const rr = Math.min(r, hx, hy);
  for (let j = 0; j < mh; j++) {
    const py = (j + 0.5) / k - pad - hy;
    for (let i = 0; i < mw; i++) {
      const px = (i + 0.5) / k - pad - hx;
      // Rounded-box distance (negative inside) and the outward normal.
      const qx = Math.abs(px) - (hx - rr);
      const qy = Math.abs(py) - (hy - rr);
      let dist: number;
      let nx: number;
      let ny: number;
      if (qx > 0 && qy > 0) {
        const l = Math.hypot(qx, qy) || 1;
        dist = l - rr;
        nx = (qx / l) * Math.sign(px);
        ny = (qy / l) * Math.sign(py);
      } else if (qx > qy) {
        dist = qx - rr;
        nx = Math.sign(px);
        ny = 0;
      } else {
        dist = qy - rr;
        nx = 0;
        ny = Math.sign(py);
      }
      const t = Math.min(1, Math.max(0, -dist / bevel)); // 0 at the rim, 1 past the bevel
      const m = Math.pow(1 - t, 2.2);
      const o = (j * mw + i) * 4;
      // Sample from further inside: the inward direction is minus the outward normal.
      d[o] = Math.round(127.5 - nx * m * 127.5);
      d[o + 1] = Math.round(127.5 - ny * m * 127.5);
      d[o + 2] = 128;
      d[o + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const out = document.createElement('canvas');
  out.width = Math.max(2, Math.round(w * k));
  out.height = Math.max(2, Math.round(h * k));
  const octx = out.getContext('2d')!;
  octx.filter = `blur(${Math.max(1, bevel * k * 0.22).toFixed(1)}px)`;
  octx.drawImage(c, -pad * k, -pad * k);
  return out.toDataURL('image/png');
}

const VARS = ['--ag-c1', '--ag-c2', '--ag-c3', '--ag-bg', '--ag-solid', '--ag-blur-d', '--ag-blur-m', '--ag-aurora-h', '--ag-speed', '--ag-flow-t', '--ag-i', '--ag-r', '--ag-px', '--ag-py'];

/** Turn one element into an aurora-glass card. Returns a cleanup function that undoes it all. */
export function attachAuroraGlass(el: HTMLElement, options: AuroraGlassOptions = {}): () => void {
  if (typeof document === 'undefined') return () => {};
  ensureCss();
  const o = { ...DEFAULTS, ...options };
  const s = el.style;
  const hadClass = el.classList.contains('ag');
  el.classList.add('ag');
  el.classList.toggle('ag-noflow', !o.flow);
  el.classList.toggle('ag-nolift', !o.lift);
  s.setProperty('--ag-c1', o.color);
  s.setProperty('--ag-c2', o.color2);
  s.setProperty('--ag-c3', o.color3);
  s.setProperty('--ag-bg', `color-mix(in srgb, ${o.tint} ${Math.round(o.tintOpacity * 100)}%, transparent)`);
  s.setProperty('--ag-solid', `color-mix(in srgb, ${o.tint} 92%, #fff)`);
  s.setProperty('--ag-blur-d', `${o.blur}px`);
  s.setProperty('--ag-blur-m', `${o.mobileBlur}px`);
  s.setProperty('--ag-aurora-h', o.auroraHeight);
  s.setProperty('--ag-speed', String(o.speed));
  s.setProperty('--ag-flow-t', `${o.flowDuration}s`);
  s.setProperty('--ag-i', String(count++ % 7));
  const r = getComputedStyle(el).borderTopLeftRadius;
  if (r) s.setProperty('--ag-r', r);

  const host = useSvg();
  const added: HTMLElement[] = [];
  const light = document.createElement('span');
  light.className = 'ag-light';
  light.setAttribute('aria-hidden', 'true');
  light.style.filter = `url(#${DRIPS[count % DRIPS.length]})`;
  light.appendChild(document.createElement('span'));
  added.push(light);
  if (o.aurora) {
    const aurora = document.createElement('span');
    aurora.className = 'ag-aurora';
    aurora.setAttribute('aria-hidden', 'true');
    aurora.append(document.createElement('span'), document.createElement('span'));
    added.push(aurora);
  }
  el.prepend(...added);

  const onMove = (e: PointerEvent) => {
    const b = el.getBoundingClientRect();
    s.setProperty('--ag-px', `${e.clientX - b.left}px`);
    s.setProperty('--ag-py', `${e.clientY - b.top}px`);
  };
  el.addEventListener('pointermove', onMove);

  // Refraction: the card's own SVG filter as its backdrop-filter, rebuilt when its size changes.
  let ro: ResizeObserver | null = null;
  let timer = 0;
  let filter: SVGFilterElement | null = null;
  if (o.refraction && refractionSupported()) {
    let size = '';
    const id = `ag-lens-${++uid}`;
    const build = () => {
      const w = Math.round(el.offsetWidth);
      const h = Math.round(el.offsetHeight);
      if (w < 8 || h < 8 || size === `${w}x${h}`) return;
      size = `${w}x${h}`;
      const rad = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
      filter?.remove();
      filter = document.createElementNS(NS, 'filter');
      filter.setAttribute('id', id);
      for (const [k, v] of Object.entries({ x: '0', y: '0', width: String(w), height: String(h), filterUnits: 'userSpaceOnUse', primitiveUnits: 'userSpaceOnUse', 'color-interpolation-filters': 'sRGB' })) filter.setAttribute(k, v);
      filter.innerHTML =
        `<feGaussianBlur in="SourceGraphic" stdDeviation="${o.refractionBlur}" edgeMode="duplicate" result="b"/>` +
        `<feImage href="${drawMap(w, h, rad, o.bevel)}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="m"/>` +
        `<feDisplacementMap in="b" in2="m" scale="${o.strength}" xChannelSelector="R" yChannelSelector="G" result="d"/>` +
        `<feColorMatrix in="d" type="saturate" values="1.6"/>`;
      host.appendChild(filter);
      const value = `url(#${id}) brightness(0.85)`;
      s.setProperty('backdrop-filter', value);
      s.setProperty('-webkit-backdrop-filter', value);
    };
    build();
    ro = new ResizeObserver(() => {
      clearTimeout(timer);
      timer = window.setTimeout(build, 120);
    });
    ro.observe(el);
  }

  return () => {
    ro?.disconnect();
    clearTimeout(timer);
    filter?.remove();
    el.removeEventListener('pointermove', onMove);
    added.forEach((n) => n.remove());
    VARS.forEach((v) => s.removeProperty(v));
    s.removeProperty('backdrop-filter');
    s.removeProperty('-webkit-backdrop-filter');
    el.classList.remove('ag-noflow', 'ag-nolift');
    if (!hadClass) el.classList.remove('ag');
    releaseSvg();
  };
}

/** Make every element matching `selector` an aurora-glass card. Returns a cleanup function. */
export function applyAuroraGlass(selector: string, options: AuroraGlassOptions = {}, root: ParentNode = document): () => void {
  if (typeof document === 'undefined') return () => {};
  const stops = Array.from(root.querySelectorAll<HTMLElement>(selector)).map((el) => attachAuroraGlass(el, options));
  return () => stops.forEach((stop) => stop());
}

export interface AuroraGlassProps extends AuroraGlassOptions {
  /** The element to render, e.g. 'section' or 'li'. */
  as?: ElementType;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}

/** A glass card. Options are read once, when it mounts. */
export default function AuroraGlass({ as = 'div', className, style, children, ...options }: AuroraGlassProps) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    return attachAuroraGlass(ref.current, options);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return createElement(as, { ref, className: className ? `ag ${className}` : 'ag', style: { borderRadius: 24, ...style } }, children);
}
