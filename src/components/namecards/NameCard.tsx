import { memo, useEffect, useId, useState } from 'react';
import { PLAIN_CARD, cardTheme, type CardTheme } from './themes';

export interface NameCardData {
  name: string;
  /** "Grade 4 B" */
  className: string;
  /** Empty leaves a line to write on. */
  subject: string;
  /** Printed on the plain card only. */
  school?: string | null;
  index?: string | null;
}

interface NameCardProps extends NameCardData {
  /** A theme id, or "plain". Unknown ids print as plain. */
  theme?: string | null;
  /** Position in the set: each card takes the theme's next character. */
  i?: number;
  /** Accent of the plain card. */
  accent?: string;
  /** Place it inside another SVG. */
  x?: number;
  y?: number;
  width?: number | string;
  height?: number | string;
  svgClass?: string;
}

/* ── Type ────────────────────────────────────────────────── */

// Fredoka has no Sinhala or Tamil letters, so those names fall through to the Noto faces.
const FONT = "Fredoka, 'Noto Sans Sinhala', 'Noto Sans Tamil', Poppins, sans-serif";
const FONT_CSS =
  'https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600&family=Noto+Sans+Sinhala:wght@500;600&family=Noto+Sans+Tamil:wght@500;600&display=swap';

/** Loads the card fonts the first time a card is shown, and re-measures the text once they arrive. */
function useCardFonts() {
  const [, bump] = useState(0);
  useEffect(() => {
    if (!document.getElementById('name-card-fonts')) {
      const link = document.createElement('link');
      link.id = 'name-card-fonts';
      link.rel = 'stylesheet';
      link.href = FONT_CSS;
      document.head.append(link);
    }
    const again = () => bump((n) => n + 1);
    document.fonts?.addEventListener('loadingdone', again);
    return () => document.fonts?.removeEventListener('loadingdone', again);
  }, []);
}

let ctx: CanvasRenderingContext2D | null | undefined;
function textWidth(text: string, size: number, weight: number) {
  if (ctx === undefined) ctx = document.createElement('canvas').getContext('2d');
  if (!ctx) return text.length * size * 0.56;
  ctx.font = `${weight} 100px ${FONT}`;
  return (ctx.measureText(text).width * size) / 100;
}

/** The largest size, up to `max`, at which the text fits the width. */
const fitSize = (text: string, width: number, max: number, weight: number) => Math.min(max, (max * width) / Math.max(1, textWidth(text, max, weight)));

/** One line while it stays easy to read, otherwise split at the space that makes the two lines most even. */
function layName(name: string, width: number, max: number, min: number) {
  const one = fitSize(name, width, max, 600);
  const words = name.split(/\s+/);
  if (one >= min || words.length < 2) return { lines: [name], size: one };
  let best = { lines: [name], longest: Infinity };
  for (let k = 1; k < words.length; k++) {
    const lines = [words.slice(0, k).join(' '), words.slice(k).join(' ')];
    const longest = Math.max(...lines.map((l) => textWidth(l, 100, 600)));
    if (longest < best.longest) best = { lines, longest };
  }
  return { lines: best.lines, size: Math.min(min * 1.06, (100 * width) / best.longest) };
}

/* ── Cards ───────────────────────────────────────────────── */

const WritingLine = ({ x1, x2, y, c }: { x1: number; x2: number; y: number; c: string }) => (
  <path d={`M${x1} ${y}H${x2}`} stroke={c} strokeWidth="3.4" strokeLinecap="round" strokeDasharray="0.1 9" />
);

/** The white writing area of a coloured card. */
function Panel({ x, w, kind, line }: NonNullable<CardTheme['panel']> & { line: string }) {
  if (kind === 'blob')
    return (
      <path
        d="M60 10C150-8 220 22 320 10S520-6 562 44C600 96 572 150 580 210S586 318 520 332C430 350 360 322 260 334S90 352 36 310C-10 262 18 200 10 140S0 30 60 10z"
        transform={`translate(${x} 28) scale(${w / 590} 1)`}
        fill="#fff"
      />
    );
  if (kind === 'scallop') {
    // Bumps of about 5 mm all the way round, a whole number on each side.
    const r = 25;
    const [cols, rows] = [Math.round((w - 2 * r) / 45), Math.round((328 - 2 * r) / 45)];
    const at = (k: number, n: number, size: number) => r + (k * (size - 2 * r)) / n;
    return (
      <g fill="#fff">
        <rect x={x + r} y={36 + r} width={w - 2 * r} height={328 - 2 * r} />
        {Array.from({ length: cols + 1 }, (_, k) => [36 + r, 364 - r].map((cy) => <circle key={`${k}-${cy}`} cx={x + at(k, cols, w)} cy={cy} r={r} />))}
        {Array.from({ length: rows - 1 }, (_, k) => [x + r, x + w - r].map((cx) => <circle key={`${k}-${cx}`} cx={cx} cy={36 + at(k + 1, rows, 328)} r={r} />))}
      </g>
    );
  }
  return (
    <>
      <rect x={x} y="36" width={w} height="328" rx="44" fill="#fff" />
      {kind === 'stitch' && <rect x={x + 13} y="49" width={w - 26} height="302" rx="32" fill="none" stroke={line} strokeWidth="3.4" strokeDasharray="13 10" strokeLinecap="round" opacity="0.7" />}
    </>
  );
}

function Row({ caption, value, x, w, y, ink, line, pill }: { caption: string; value: string; x: number; w: number; y: number; ink: string; line: string; pill?: boolean }) {
  const at = x + 118;
  return (
    <>
      {pill && <rect x={x - 24} y={y - 44} width={w + 48} height="66" rx="33" fill="#fff" />}
      <text x={x} y={y} fontSize="27" fontWeight="500" fill={line}>
        {caption}
      </text>
      {value && (
        <text x={at} y={y} fontSize={fitSize(value, w - 130, 39, 600)} fontWeight="600" fill={ink}>
          {value}
        </text>
      )}
      {/* A pill is its own line; only an empty one needs the dots to write on. */}
      {(!pill || !value) && <WritingLine x1={at} x2={x + w} y={y + (pill ? 9 : 15)} c={line} />}
    </>
  );
}

function PictureCard({ theme, i, name, className, subject, clip }: NameCardData & { theme: CardTheme; i: number; clip: string }) {
  const v = theme.variants[i % theme.variants.length];
  const { x, w } = theme.text;
  const laid = layName(name, w - 10, 56, 39);
  const two = laid.lines.length > 1;
  const { Back, Front, Over, pills } = theme;
  return (
    <g clipPath={`url(#${clip})`}>
      <rect width="900" height="400" fill={v.base} />
      <Back v={v} i={i} />
      {theme.panel && <Panel {...theme.panel} line={v.line} />}
      {Front && <Front v={v} i={i} />}
      <g transform={`translate(${theme.art.x} ${theme.art.y}) scale(${theme.art.s})`}>
        {theme.sticker && (
          <g className="nc-sticker">
            <v.Art />
          </g>
        )}
        <v.Art />
      </g>
      {Over && <Over v={v} i={i} />}
      {pills && <rect x={x - 24} y={two ? 42 : 66} width={w + 48} height={two ? 114 : 90} rx="45" fill="#fff" />}
      {laid.lines.map((l, k) => (
        <text key={k} x={x} y={two ? (pills ? 88 : 92) + k * 44 : 128} fontSize={laid.size} fontWeight="600" fill={v.ink}>
          {l}
        </text>
      ))}
      {!pills && <WritingLine x1={x} x2={x + w} y={151} c={v.line} />}
      <Row caption="Class" value={className} x={x} w={w} y={pills ? 221 : 219} ink={v.ink} line={v.line} pill={pills} />
      <Row caption="Subject" value={subject} x={x} w={w} y={302} ink={v.ink} line={v.line} pill={pills} />
      {theme.dotted && <rect x="15" y="15" width="870" height="370" rx="32" fill="none" stroke={v.line} strokeWidth="8" strokeDasharray="0.1 18.7" strokeLinecap="round" />}
      {theme.outline && <rect x="2.5" y="2.5" width="895" height="395" rx="40" fill="none" stroke={v.line} strokeWidth="5" />}
    </g>
  );
}

function PlainCard({ name, className, subject, school, index, accent, clip }: NameCardData & { accent: string; clip: string }) {
  const ink = '#2a3570';
  const soft = '#5b66a3';
  const laid = layName(name, 800, 58, 42);
  const two = laid.lines.length > 1;
  return (
    <g clipPath={`url(#${clip})`}>
      <rect width="900" height="400" fill="#fff" />
      <rect width="28" height="400" fill={accent} />
      {laid.lines.map((l, k) => (
        <text key={k} x="66" y={two ? 66 + k * 46 : 92} fontSize={laid.size} fontWeight="600" fill={ink}>
          {l}
        </text>
      ))}
      {school && (
        <text x="66" y={two ? 160 : 148} fontSize={fitSize(school, 780, 34, 500)} fontWeight="500" fill={soft}>
          {school}
        </text>
      )}
      <text x="66" y={school ? (two ? 206 : 198) : 160} fontSize="34" fontWeight="500" fill={soft}>
        {[className, index && `Index ${index}`].filter(Boolean).join('  |  ')}
      </text>
      <path d="M66 250h780" stroke="#dce0f0" strokeWidth="3" />
      <text x="66" y="326" fontSize="30" fontWeight="500" fill="#8e98c9">
        Subject
      </text>
      {subject ? (
        <text x="200" y="326" fontSize={fitSize(subject, 640, 44, 600)} fontWeight="600" fill={ink}>
          {subject}
        </text>
      ) : (
        <path d="M200 332h640" stroke="#b9c0e0" strokeWidth="3" strokeDasharray="10 9" />
      )}
      <rect x="2" y="2" width="896" height="396" rx="38" fill="none" stroke="#ccd2e8" strokeWidth="4" />
    </g>
  );
}

/** One printed name card, 90 × 40 mm. The same drawing is used for previews and for printing. */
export const NameCard = memo(function NameCard({ theme, i = 0, accent = '#1c2554', svgClass, x, y, width, height, ...data }: NameCardProps) {
  useCardFonts();
  const clip = `nc${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const found = theme === PLAIN_CARD ? undefined : cardTheme(theme);
  const card = { ...data, name: data.name.trim().replace(/\s+/g, ' ') || 'Your child’s name' };
  return (
    <svg
      viewBox="0 0 900 400"
      className={svgClass}
      x={x}
      y={y}
      width={width}
      height={height}
      role="img"
      aria-label={`Name card: ${[card.name, card.className, card.subject].filter(Boolean).join(', ')}`}
      fontFamily={FONT}
    >
      <clipPath id={clip}>
        <rect width="900" height="400" rx="42" />
      </clipPath>
      {found ? <PictureCard {...card} theme={found} i={i} clip={clip} /> : <PlainCard {...card} accent={accent} clip={clip} />}
    </svg>
  );
});
