/** Colours and background pieces shared by the name card templates. Cards are 900 × 400, 10 units to 1 mm. */
import { Star, Twinkle } from './art';

/** Background, names, captions and lines, then two backdrop colours. */
export type Palette = [base: string, ink: string, line: string, a: string, b: string];

/** Bright card, white writing panel. */
export const BOLD = {
  teal: ['#1fa9b8', '#0f3d4c', '#1896a4', '#168d9c', '#ffd45c'],
  sun: ['#ffd24d', '#4a3505', '#cf8f08', '#f5bb27', '#ffffff'],
  blue: ['#3f7fe0', '#14305f', '#3a78d8', '#336dc6', '#ffe27a'],
  violet: ['#7a5fd6', '#2f2266', '#7a5fd6', '#684dc2', '#ffd45c'],
  coral: ['#ff8d6b', '#5c2413', '#e8663f', '#f57a55', '#fff0c9'],
  mint: ['#8fdcc4', '#124a3c', '#2f9c7c', '#74ccb1', '#ffffff'],
  pink: ['#f58fb0', '#5f1c38', '#dd5c88', '#e97a9f', '#fff0c9'],
  green: ['#6cc26b', '#1e4a20', '#3f9a48', '#58b158', '#ffe27a'],
  orange: ['#ffa94a', '#5c2f05', '#dd7a12', '#f59530', '#fff3cf'],
  sky: ['#7cc8f2', '#12405f', '#2f8fc8', '#62b6e6', '#ffffff'],
} satisfies Record<string, Palette>;

/** Pale card, white writing panel. */
export const PASTEL = {
  mint: ['#cdeee2', '#17493c', '#36a183', '#b3e2d2', '#ffffff'],
  pink: ['#ffd7e2', '#6b2440', '#e0668f', '#ffc3d3', '#ffffff'],
  sky: ['#cfe8fb', '#173f63', '#3d8fcf', '#b5daf5', '#ffffff'],
  sun: ['#ffecb5', '#573a08', '#cf940e', '#ffe094', '#ffffff'],
  lilac: ['#e2d8fb', '#3c2c74', '#8465d6', '#d1c3f5', '#ffffff'],
  peach: ['#ffdcc6', '#6b300f', '#e0733a', '#ffccae', '#ffffff'],
} satisfies Record<string, Palette>;

/** White card, no panel. */
export const PAPER = {
  honey: ['#ffffff', '#5b3a12', '#dc9a1c', '#ffefc6', '#e2f3d3'],
  rose: ['#ffffff', '#6b2440', '#ea7899', '#ffdbe5', '#fff0c9'],
  leaf: ['#ffffff', '#28501a', '#5da83a', '#dff3c9', '#d3eefb'],
  peach: ['#ffffff', '#6b300f', '#ea7730', '#ffe0c9', '#e2f3d3'],
  ice: ['#ffffff', '#23406b', '#5b93d6', '#d8e9fb', '#ffe1ea'],
  aqua: ['#ffffff', '#1f4a45', '#36a393', '#d2f1ea', '#ffe6c9'],
  lilac: ['#ffffff', '#43307a', '#9c7fe0', '#e8deff', '#ffe1ea'],
} satisfies Record<string, Palette>;

/** Deep card, white text straight on it. */
export const DEEP = {
  night: ['#232f74', '#ffffff', '#b9c4ff', '#2f3e8e', '#ffd14f'],
  plum: ['#5b3396', '#ffffff', '#e2c9ff', '#6d43ab', '#ffd14f'],
  sea: ['#0f6f7c', '#ffffff', '#a8ecee', '#1a8290', '#ffe27a'],
  wine: ['#a53560', '#ffffff', '#ffd3e2', '#b84a74', '#ffe27a'],
  forest: ['#23704c', '#ffffff', '#b8f0cf', '#2f845c', '#ffd14f'],
  rust: ['#ad4a24', '#ffffff', '#ffdcc8', '#be5d36', '#ffe27a'],
  azure: ['#2369bb', '#ffffff', '#cfe6ff', '#347bce', '#ffe27a'],
} satisfies Record<string, Palette>;

/* ── Pieces ──────────────────────────────────────────────── */

/** Evenly scattered points that look random but never change between two drawings of the same card. */
function scatter(cols: number, rows: number) {
  const cell = { w: 900 / cols, h: 400 / rows };
  return Array.from({ length: cols * rows }, (_, n) => {
    const col = n % cols;
    const row = Math.floor(n / cols);
    const r = (k: number) => Math.abs(Math.sin((n + 1) * k) * 1000) % 1;
    return { x: (col + 0.2 + r(12.9) * 0.6) * cell.w, y: (row + 0.2 + r(78.2) * 0.6) * cell.h, r: r(37.7) };
  });
}
const FEW = scatter(9, 4);
const MANY = scatter(14, 6);

/** Rays from a point, for the sunburst cards. */
export function Rays({ x, y, c, n = 12 }: { x: number; y: number; c: string; n?: number }) {
  const at = (k: number) => {
    const a = (k / (n * 2)) * Math.PI * 2 + 0.07;
    return `${(x + Math.cos(a) * 1000).toFixed(1)} ${(y + Math.sin(a) * 1000).toFixed(1)}`;
  };
  return <path d={Array.from({ length: n }, (_, k) => `M${x} ${y}L${at(k * 2)}L${at(k * 2 + 1)}z`).join('')} fill={c} />;
}

export const Polka = ({ c, r = 15 }: { c: string; r?: number }) => (
  <g fill={c}>
    {Array.from({ length: 6 * 16 }, (_, n) => {
      const row = Math.floor(n / 16);
      return <circle key={n} cx={(n % 16) * 62 + (row % 2 ? 31 : 0) - 8} cy={row * 72 + 20} r={r} />;
    })}
  </g>
);

export const Stripes = ({ c }: { c: string }) => (
  <path d={Array.from({ length: 13 }, (_, k) => `M${k * 104 - 400} 400l400-400h52l-400 400z`).join('')} fill={c} />
);

const CONFETTI = ['#ffffff', '#ffd45c', '#ff7a8f', '#5fe0cf', '#8f6be8'];
export const Sprinkles = ({ shift = 0 }: { shift?: number }) => (
  <g strokeWidth="9" strokeLinecap="round">
    {MANY.map((p, n) => (
      <path key={n} d="M-8 0h16" stroke={CONFETTI[(n + shift) % CONFETTI.length]} transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${Math.round(p.r * 180)})`} />
    ))}
  </g>
);

export const Flakes = ({ c }: { c: string }) => (
  <g fill={c} stroke={c} strokeLinecap="round">
    {FEW.map((p, n) =>
      n % 3 ? (
        <circle key={n} cx={p.x} cy={p.y} r={4 + p.r * 5} stroke="none" />
      ) : (
        <path key={n} d="M-13 0h26M-6.5-11.3l13 22.6M6.5-11.3l-13 22.6" strokeWidth="4.5" transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`} />
      ),
    )}
  </g>
);

/** Stars round the text of a card whose character stands on the left. */
export const StarField = ({ c }: { c: string }) => (
  <g>
    {FEW.map((p, n) =>
      (p.x > 300 ? (p.y > 48 && p.y < 340) || p.x > 800 : p.y > 60) ? null : n % 4 === 0 ? <Twinkle key={n} x={p.x} y={p.y} r={9 + p.r * 7} c={c} o={0.9} /> : n % 7 === 3 ? <Star key={n} x={p.x} y={p.y} r={7} c={c} o={0.7} turn={p.r * 60} /> : <circle key={n} cx={p.x} cy={p.y} r={2.5 + p.r * 2} fill={c} opacity="0.6" />,
    )}
  </g>
);

export const Cloud = ({ x, y, s = 1, c = '#fff', o = 1 }: { x: number; y: number; s?: number; c?: string; o?: number }) => (
  <path d="M30 60C8 60 0 46 4 32 8 20 20 16 30 18 34 4 48-2 62 2c12 2 20 10 22 20 14-4 28 4 30 18 2 12-8 20-20 20z" fill={c} opacity={o} transform={`translate(${x} ${y}) scale(${s})`} />
);

export const Waves = ({ y, c, step = 90, h = 20 }: { y: number; c: string; step?: number; h?: number }) => (
  <path d={`M-${step} ${y}${Array.from({ length: Math.ceil(1100 / step) }, (_, k) => `q${step / 2} ${k % 2 ? h : -h} ${step} 0`).join('')}V400H-${step}z`} fill={c} />
);

/** A broad tropical leaf; its stalk starts at (x, y). */
export const Leaf = ({ x, y, s = 1, turn = 0, c, rib }: { x: number; y: number; s?: number; turn?: number; c: string; rib: string }) => (
  <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${s})`}>
    <path d="M0 0C-52-20-72-74-52-132-40-164-18-184 0-196 18-184 40-164 52-132 72-74 52-20 0 0z" fill={c} />
    <path d="M0 0v-168M0-36l-34-26M0-36l34-26M0-76l-38-28M0-76l38-28M0-116l-28-24M0-116l28-24" stroke={rib} strokeWidth="5" strokeLinecap="round" fill="none" />
  </g>
);

export const Note = ({ x, y, s = 1, c, two }: { x: number; y: number; s?: number; c: string; two?: boolean }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill={c} stroke={c} strokeWidth="6" strokeLinejoin="round" strokeLinecap="round">
    <ellipse rx="13" ry="10" transform="rotate(-18)" stroke="none" />
    {two ? (
      <>
        <ellipse cx="46" cy="-8" rx="13" ry="10" transform="rotate(-18 46 -8)" stroke="none" />
        <path d="M10-3v-54l46-9v54M10-45l46-9" fill="none" />
      </>
    ) : (
      <path d="M10-3v-54q4 14 18 20" fill="none" />
    )}
  </g>
);

const gridPath = Array.from({ length: 31 }, (_, k) => `M${k * 30} 0v400`).join('') + Array.from({ length: 14 }, (_, k) => `M0 ${k * 30 + 5}h900`).join('');
export const Grid = ({ c }: { c: string }) => <path d={gridPath} stroke={c} strokeWidth="2.5" fill="none" />;

/** Honeycomb outline corner for the lab cards. */
export const Hexes = ({ x, y, s = 1, c }: { x: number; y: number; s?: number; c: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" stroke={c} strokeWidth="5" strokeLinejoin="round">
    {[[0, 0], [78, 0], [39, 67], [117, 67], [156, 0]].map(([dx, dy], k) => (
      <path key={k} d="M0-45L39-22.5V22.5L0 45L-39 22.5V-22.5z" transform={`translate(${dx} ${dy})`} />
    ))}
  </g>
);

const BLADES = [36, 26, 38, 24, 34, 22, 40, 26, 32];
/** Grass along the bottom edge. */
export const Grass = ({ c }: { c: string }) => (
  <path d={`M0 400v-26${Array.from({ length: 36 }, (_, k) => `q${13} -${BLADES[k % 9]} 25 0`).join('')}v26z`} fill={c} />
);

/** A row of lotus petals along the top or bottom edge. */
export const Petals = ({ c, d, bottom }: { c: string; d: string; bottom?: boolean }) => (
  <g transform={bottom ? 'translate(0 400) scale(1 -1)' : undefined}>
    {Array.from({ length: 16 }, (_, k) => (
      <g key={k} transform={`translate(${k * 60} 0)`}>
        <path d="M-30 0C-30 18-14 26 0 36 14 26 30 18 30 0z" fill={c} />
        <path d="M-15 0C-15 9-7 13 0 20 7 13 15 9 15 0z" fill={d} />
      </g>
    ))}
  </g>
);
