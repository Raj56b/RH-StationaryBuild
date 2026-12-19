import { lazy, Suspense, useId } from 'react';
import type { CoverDesignId, PlasticTypeId } from '../config/siteConfig';
import { classLine } from '../lib/labels';

// All the name card drawings sit in their own chunk: the home page shows covers without them.
const NameCard = lazy(() => import('./namecards/NameCard').then((m) => ({ default: m.NameCard })));

export interface CoverPreviewProps {
  design: CoverDesignId;
  childName: string;
  school: string;
  grade: string;
  classSection?: string;
  subject?: string;
  /** "blank" leaves the subject line empty for handwriting. */
  subjectMode?: 'preprint' | 'blank';
  /** Name card template. Plain, or none, draws the simple label. */
  nameCard?: string | null;
  nameCardIndex?: number;
  plastic?: PlasticTypeId;
  /** Free text for the school design, e.g. "Maths - blue, Science - green". The first colour word tints the paper. */
  coverNotes?: string;
  className?: string;
  title?: string;
}

const PAPER_COLOURS: Record<string, string> = {
  brown: '#B5875A',
  kraft: '#B5875A',
  blue: '#3E6FB8',
  'light blue': '#8CB8E3',
  navy: '#24346E',
  green: '#3E8E5A',
  red: '#C24A4A',
  maroon: '#7D2B37',
  yellow: '#E8C547',
  orange: '#E08A3C',
  pink: '#E58FB0',
  purple: '#7A5BB5',
  white: '#F4F4F2',
  grey: '#9AA0AA',
  gray: '#9AA0AA',
  black: '#2B2B2E',
};

function paperFromNotes(notes?: string) {
  if (!notes) return PAPER_COLOURS.brown;
  const lower = notes.toLowerCase();
  let best: { at: number; hex: string } | null = null;
  for (const [word, hex] of Object.entries(PAPER_COLOURS)) {
    const at = lower.search(new RegExp(`\\b${word}\\b`));
    if (at >= 0 && (!best || at < best.at || (at === best.at && word.includes(' ')))) best = { at, hex };
  }
  return best?.hex ?? PAPER_COLOURS.brown;
}

function fit(text: string, max: number, base: number, min = 10) {
  if (!text) return base;
  return Math.max(min, Math.min(base, (max / text.length) * 1.9));
}

/** A school exercise book, covered, labelled and wrapped — rendered from live form data. */
export function CoverPreview({
  design,
  childName,
  school,
  grade,
  classSection,
  subject = 'Mathematics',
  subjectMode = 'preprint',
  nameCard,
  nameCardIndex = 0,
  plastic = 'standard_clear',
  coverNotes,
  className,
  title,
}: CoverPreviewProps) {
  const uid = useId().replace(/:/g, '');
  const hasCard = !!nameCard && nameCard !== 'plain';
  const id = (k: string) => `${uid}-${k}`;

  const name = childName.trim() || 'Your child’s name';
  const schoolText = school.trim() || 'School name';
  const gradeText = [grade.trim() ? `Grade ${grade.trim().replace(/^grade\s*/i, '')}` : 'Grade', classSection?.trim()].filter(Boolean).join(' · ');
  const subjectText = subjectMode === 'blank' ? '' : subject;

  const W = 300;
  const H = 400;
  const book = { x: 26, y: 18, w: 250, h: 362 };

  const schoolPaper = paperFromNotes(coverNotes);
  const paper =
    design === 'classic' ? '#1C2554' : design === 'playful' ? '#7CC3EC' : design === 'minimal' ? '#F6F6F3' : schoolPaper;

  const labelY = design === 'minimal' ? 236 : 222;
  const label = { x: book.x + 28, y: labelY, w: book.w - 56, h: 122 };
  const ink = '#1C2554';

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className={className}
      role="img"
      aria-label={title ?? `Book cover preview: ${name}, ${schoolText}, ${gradeText}`}
    >
      <defs>
        <linearGradient id={id('spine')} x1="0" x2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0.32" />
          <stop offset="0.6" stopColor="#000" stopOpacity="0.06" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={id('gloss')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.38" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.44" stopColor="#fff" stopOpacity={plastic === 'heavy_glossy' ? 0.5 : 0.28} />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.58" stopColor="#fff" stopOpacity={plastic === 'heavy_glossy' ? 0.22 : 0.1} />
          <stop offset="0.62" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <filter id={id('shadow')} x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="10" stdDeviation="10" floodColor="#141A3D" floodOpacity="0.22" />
        </filter>
        <pattern id={id('fibre')} width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M3 9h9M22 4h6M30 27h8M8 31h5M17 19h7" stroke="#000" strokeOpacity="0.07" strokeWidth="1" strokeLinecap="round" />
          <path d="M12 14h4M34 12h3M2 22h4" stroke="#fff" strokeOpacity="0.08" strokeWidth="1" strokeLinecap="round" />
        </pattern>
        <clipPath id={id('clip')}>
          <rect x={book.x} y={book.y} width={book.w} height={book.h} rx="6" />
        </clipPath>
      </defs>

      {/* page block peeking out on the right */}
      <rect x={book.x + 6} y={book.y + 5} width={book.w} height={book.h - 6} rx="5" fill="#F3F1EA" filter={`url(#${id('shadow')})`} />
      <path d={`M${book.x + book.w + 1} ${book.y + 14}v${book.h - 28}`} stroke="#DAD6CB" strokeWidth="1" />
      <path d={`M${book.x + book.w + 4} ${book.y + 16}v${book.h - 32}`} stroke="#DAD6CB" strokeWidth="1" />

      <g clipPath={`url(#${id('clip')})`}>
        <rect x={book.x} y={book.y} width={book.w} height={book.h} fill={paper} />

        {design === 'classic' && (
          <g>
            <rect x={book.x + 14} y={book.y + 14} width={book.w - 28} height={book.h - 28} fill="none" stroke="#C9A961" strokeWidth="2" />
            <rect x={book.x + 20} y={book.y + 20} width={book.w - 40} height={book.h - 40} fill="none" stroke="#C9A961" strokeWidth="0.8" />
            {[
              [book.x + 14, book.y + 14],
              [book.x + book.w - 14, book.y + 14],
              [book.x + 14, book.y + book.h - 14],
              [book.x + book.w - 14, book.y + book.h - 14],
            ].map(([cx, cy]) => (
              <path key={`${cx}-${cy}`} d={`M${cx} ${cy - 7}l7 7-7 7-7-7z`} fill="#C9A961" />
            ))}
            {/* repeating chevron band */}
            <g opacity="0.35">
              {Array.from({ length: 11 }).map((_, i) => (
                <path key={i} d={`M${book.x + 30 + i * 19} 196l9.5 -8 9.5 8`} fill="none" stroke="#C9A961" strokeWidth="1.2" />
              ))}
            </g>
            {/* crest */}
            <g transform={`translate(${book.x + book.w / 2} 98)`}>
              <path d="M-30 -36h60v34c0 22-16 36-30 42-14-6-30-20-30-42z" fill="#24346E" stroke="#C9A961" strokeWidth="2.5" />
              <path d="M-30 -14h60" stroke="#C9A961" strokeWidth="1.2" />
              <path d="M-15 -2c6-3 11-3 15 1 4-4 9-4 15-1v20c-6-3-11-3-15 1-4-4-9-4-15-1z" fill="#F4EBD3" />
              <path d="M0 -1v20" stroke="#24346E" strokeWidth="1.2" />
              <path d="M0 -30l2.6 5.4 6 .8-4.3 4.2 1 6-5.3-2.8-5.3 2.8 1-6-4.3-4.2 6-.8z" fill="#C9A961" />
            </g>
          </g>
        )}

        {design === 'playful' && (
          <g>
            <circle cx={book.x + 210} cy={book.y + 46} r="38" fill="#FFD95A" />
            <circle cx={book.x + 210} cy={book.y + 46} r="27" fill="#FFE68A" />
            {[
              [60, 70, 1.1, '#fff'],
              [140, 44, 0.7, '#FFE68A'],
              [92, 150, 0.9, '#FF8FB1'],
              [214, 150, 0.8, '#fff'],
              [52, 196, 0.6, '#FFE68A'],
              [240, 98, 0.55, '#FF8FB1'],
            ].map(([x, y, s, c], i) => (
              <path
                key={i}
                transform={`translate(${x} ${y}) scale(${s})`}
                d="M0 -14l4.1 8.4 9.3 1.4-6.7 6.5 1.6 9.2L0 7.2l-8.3 4.3 1.6-9.2-6.7-6.5 9.3-1.4z"
                fill={c as string}
              />
            ))}
            {/* pencil */}
            <g transform={`translate(${book.x + 30} 112) rotate(-28)`}>
              <rect width="74" height="13" rx="2" fill="#FF9F43" />
              <rect x="62" width="12" height="13" fill="#FF8FB1" />
              <rect x="58" width="4" height="13" fill="#C8CCD6" />
              <path d="M0 0l-14 6.5L0 13z" fill="#F6D5A7" />
              <path d="M-14 6.5l5-2.3v4.6z" fill="#1C2554" />
            </g>
            {/* squiggles & dots */}
            <path d="M150 104c8-8 16 8 24 0s16 8 24 0" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
            <path d="M48 360c10-10 20 10 30 0s20 10 30 0" fill="none" stroke="#FFE68A" strokeWidth="3" strokeLinecap="round" />
            <circle cx="236" cy="356" r="6" fill="#FF8FB1" />
            <circle cx="214" cy="366" r="3.5" fill="#fff" />
            <circle cx="120" cy="190" r="3" fill="#fff" />
          </g>
        )}

        {design === 'minimal' && (
          <g>
            <rect x={book.x} y={book.y + 34} width={book.w} height="40" fill="#3F4FD0" />
            <rect x={book.x} y={book.y + 78} width={book.w} height="6" fill="#3F4FD0" opacity="0.4" />
            <text
              x={book.x + 22}
              y={book.y + 150}
              fill={ink}
              fontFamily="Bricolage Grotesque, sans-serif"
              fontWeight="800"
              fontSize={fit(name.split(' ')[0], 210, 44, 20)}
              letterSpacing="-1"
            >
              {name.split(' ')[0]}
            </text>
            <text x={book.x + 22} y={book.y + 176} fill="#6370AE" fontFamily="Atkinson Hyperlegible, sans-serif" fontSize="13">
              {subjectText || 'Exercise book'}
            </text>
          </g>
        )}

        {design === 'school' && (
          <g>
            <rect x={book.x} y={book.y} width={book.w} height={book.h} fill={`url(#${id('fibre')})`} />
            <rect x={book.x} y={book.y} width={book.w} height={book.h} fill="#000" opacity="0.03" />
          </g>
        )}

        {/* the printed name label */}
        {hasCard && (
          <>
            <rect x={book.x + 22} y={label.y + 14} width={book.w - 36} height={((book.w - 36) * 4) / 9} rx="11" fill="#000" opacity="0.2" />
            <Suspense fallback={null}>
              <NameCard
                theme={nameCard}
                i={nameCardIndex}
                name={name}
                className={classLine(grade, classSection)}
                subject={subjectText}
                x={book.x + 22}
                y={label.y + 12}
                width={book.w - 36}
                height={((book.w - 36) * 4) / 9}
              />
            </Suspense>
          </>
        )}
        <g display={hasCard ? 'none' : undefined}>
          <rect x={label.x} y={label.y + 2} width={label.w} height={label.h} rx={design === 'playful' ? 14 : 6} fill="#000" opacity="0.12" />
          <rect
            x={label.x}
            y={label.y}
            width={label.w}
            height={label.h}
            rx={design === 'playful' ? 14 : 6}
            fill="#FFFFFF"
            stroke={design === 'classic' ? '#C9A961' : design === 'playful' ? '#FF8FB1' : 'none'}
            strokeWidth={design === 'playful' ? 2.5 : 1.5}
            strokeDasharray={design === 'playful' ? '6 5' : undefined}
          />
          {design === 'minimal' && <rect x={label.x} y={label.y} width="5" height={label.h} fill="#3F4FD0" />}
          <text
            x={label.x + label.w / 2}
            y={label.y + 30}
            textAnchor="middle"
            fill={ink}
            fontFamily="Bricolage Grotesque, sans-serif"
            fontWeight="700"
            fontSize={fit(name, label.w - 20, 19, 11)}
          >
            {name}
          </text>
          <text
            x={label.x + label.w / 2}
            y={label.y + 51}
            textAnchor="middle"
            fill="#435092"
            fontFamily="Atkinson Hyperlegible, sans-serif"
            fontSize={fit(schoolText, label.w - 20, 12.5, 9)}
          >
            {schoolText}
          </text>
          <text x={label.x + label.w / 2} y={label.y + 69} textAnchor="middle" fill="#435092" fontFamily="Atkinson Hyperlegible, sans-serif" fontSize="12">
            {gradeText}
          </text>
          <line x1={label.x + 14} x2={label.x + label.w - 14} y1={label.y + 82} y2={label.y + 82} stroke="#DCE0F0" />
          <text x={label.x + 14} y={label.y + 104} fill="#8E98C9" fontFamily="Atkinson Hyperlegible, sans-serif" fontSize="11">
            Subject
          </text>
          {subjectText ? (
            <text x={label.x + 62} y={label.y + 104} fill={ink} fontFamily="Atkinson Hyperlegible, sans-serif" fontWeight="700" fontSize="13">
              {subjectText}
            </text>
          ) : (
            <line x1={label.x + 62} x2={label.x + label.w - 14} y1={label.y + 106} y2={label.y + 106} stroke="#B9C0E0" strokeDasharray="2 3" />
          )}
        </g>

        {/* spine shading */}
        <rect x={book.x} y={book.y} width="26" height={book.h} fill={`url(#${id('spine')})`} />
        <path d={`M${book.x + 13} ${book.y}v${book.h}`} stroke="#000" strokeOpacity="0.12" />

        {/* plastic wrap */}
        {plastic === 'heavy_matte' ? (
          <rect x={book.x} y={book.y} width={book.w} height={book.h} fill="#fff" opacity="0.1" />
        ) : (
          <rect x={book.x} y={book.y} width={book.w} height={book.h} fill={`url(#${id('gloss')})`} />
        )}
      </g>

      {/* plastic fold edge */}
      <rect
        x={book.x - 1}
        y={book.y - 1}
        width={book.w + 2}
        height={book.h + 2}
        rx="7"
        fill="none"
        stroke="#fff"
        strokeOpacity={plastic === 'standard_clear' ? 0.5 : 0.8}
        strokeWidth={plastic === 'standard_clear' ? 1 : 2.5}
      />
    </svg>
  );
}
