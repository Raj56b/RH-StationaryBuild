import {
  BookOpen,
  Check,
  ClipboardCheck,
  Globe2,
  House,
  MapPin,
  NotebookPen,
  Palette,
  PenLine,
  Printer,
  Ruler,
  Scissors,
  Send,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Tag,
  Truck,
} from 'lucide-react';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { cx } from './ui';

/*
 * Hero showcase: how an order goes, as six short animated scenes (owner asked for a modern,
 * animated "our workflow" in the style of Apple / Google / Microsoft product pages; later: no card,
 * no heading, no step bar, no background, just the animation, with plenty of small story details
 * but no new words: the chips keep theirs).
 * You send the list → we buy everything → cover each book → print the name label → wrap it in
 * plastic → deliver. One book carries through the cover, label, wrap and delivery scenes, so it
 * changes in place. Click the picture to pause or play.
 *
 * The scenes are CSS keyed to `data-stage` on the root (styles in index.css, `.wf-*`); sizes are
 * in container units (cqw) of the stage, so the whole picture scales with its box. Autoplay runs
 * only while it is on screen and the tab is visible. Reduced motion: no autoplay, every scene
 * shown in its finished state.
 */

const STEPS = [
  { title: 'you send the list', ms: 4400 },
  { title: 'we buy every book and item', ms: 4200 },
  { title: 'we cover each one', ms: 4200 },
  { title: 'we print your child’s name label', ms: 4000 },
  { title: 'we wrap it in plastic', ms: 3800 },
  { title: 'we deliver it to your door', ms: 5800 },
] as const;

const ITEMS = [
  { icon: NotebookPen, x: 26, tint: 'linear-gradient(135deg, #38bdf8, #5263e0)' },
  { icon: BookOpen, x: 38, tint: 'linear-gradient(135deg, #a66cf5, #e05a9c)' },
  { icon: PenLine, x: 50, tint: 'linear-gradient(135deg, #6ee7b7, #0d9488)' },
  { icon: Ruler, x: 62, tint: 'linear-gradient(135deg, #fcd34d, #9c6e44)' },
  { icon: Globe2, x: 74, tint: 'linear-gradient(135deg, #fb7185, #e05a9c)' },
];

/** CSS custom properties for an inline style. */
const vars = (v: Record<string, string | number>, extra?: CSSProperties) => ({ ...v, ...extra }) as CSSProperties;

/** A small confetti burst (pieces fly out from one point; styles `.wf-burst`). */
const BURST = ['#965af5', '#28bec8', '#6ee7b7', '#f0a0e0', '#fcd34d', '#5263e0', '#28bec8', '#965af5', '#fcd34d', '#6ee7b7'];
function Burst({ className, style }: { className: string; style?: CSSProperties }) {
  return (
    <span className={cx('wf-burst', className)} style={style}>
      {BURST.map((c, i) => (
        <i key={i} style={vars({ '--a': `${i * 36 + (i % 2) * 14}deg`, '--r': 9 + (i % 3) * 3.5, '--c': c })} />
      ))}
    </span>
  );
}

/** Light motes drifting across the whole picture. */
const MOTES = [
  { x: 8, y: 20, s: 0.9, d: 7, t: 0 },
  { x: 22, y: 78, s: 0.6, d: 9, t: -3 },
  { x: 46, y: 10, s: 0.7, d: 8, t: -5 },
  { x: 63, y: 86, s: 1, d: 10, t: -2 },
  { x: 80, y: 30, s: 0.6, d: 7.5, t: -6 },
  { x: 93, y: 64, s: 0.8, d: 9.5, t: -1 },
  { x: 36, y: 50, s: 0.5, d: 11, t: -4 },
];

const reduceMotion = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** The navy "Classic Academic" cover, drawn small. */
function CoverArt() {
  return (
    <svg viewBox="0 0 120 160" className="absolute inset-0 size-full" preserveAspectRatio="none" aria-hidden>
      <defs>
        <linearGradient id="wf-navy" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#2b3a80" />
          <stop offset="1" stopColor="#18224f" />
        </linearGradient>
      </defs>
      <rect width="120" height="160" fill="url(#wf-navy)" />
      <rect x="7" y="7" width="106" height="146" fill="none" stroke="#d4b06a" strokeWidth="1.6" />
      <rect x="11" y="11" width="98" height="138" fill="none" stroke="#d4b06a" strokeWidth="0.6" opacity="0.7" />
      <path d="M60 22 l13 5 v12 c0 9 -6 14 -13 17 c-7 -3 -13 -8 -13 -17 v-12 z" fill="#1c2760" stroke="#d4b06a" strokeWidth="1.4" />
      <path d="M53 36 q7 -3 7 0 q0 -3 7 0 v9 q-7 -3 -7 0 q0 -3 -7 0 z" fill="#f4f1e6" />
      <path d="M60 25 l1.5 3 3 .4 -2.2 2 .6 3 -2.9 -1.5 -2.9 1.5 .6 -3 -2.2 -2 3 -.4 z" fill="#d4b06a" />
      <path d="M14 68 l6 -4 6 4 6 -4 6 4 6 -4 6 4 6 -4 6 4 6 -4 6 4 6 -4 6 4 6 -4 6 4 6 -4" fill="none" stroke="#d4b06a" strokeWidth="0.9" opacity="0.8" />
    </svg>
  );
}

export function WorkflowShowcase({ className }: { className?: string }) {
  const [stage, setStage] = useState(0);
  const [playing, setPlaying] = useState(() => !reduceMotion());
  const [inView, setInView] = useState(true);
  const root = useRef<HTMLDivElement>(null);
  const elapsed = useRef(0);

  // Only run while on screen and the tab is visible.
  useEffect(() => {
    const el = root.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.25 });
    io.observe(el);
    return () => {
      io.disconnect();
    };
  }, []);

  // The clock: moves on to the next scene when this one has played (pausing keeps its place).
  useEffect(() => {
    if (!playing || !inView) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      if (document.hidden) {
        last = now;
        raf = requestAnimationFrame(tick);
        return;
      }
      elapsed.current += Math.min(100, now - last);
      last = now;
      if (elapsed.current >= STEPS[stage].ms) {
        elapsed.current = 0;
        setStage((s) => (s + 1) % STEPS.length);
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
    };
  }, [stage, playing, inView]);

  const paused = !playing || !inView;

  return (
    <div
      ref={root}
      className={cx('wf', className)}
      data-stage={stage}
      data-paused={paused || undefined}
      role="img"
      aria-label={`How an order goes: ${STEPS.map((s) => s.title).join(', then ')}.`}
      onClick={() => setPlaying((p) => !p)}
    >
      {/* The picture (decorative: the label above says the same in words) */}
      <div className="wf-stage" aria-hidden>
        <span className="wf-motes">
          {MOTES.map(({ x, y, s, d, t }, i) => (
            <i key={i} style={vars({ '--s': s, left: `${x}%`, top: `${y}%`, animationDuration: `${d}s`, animationDelay: `${t}s` })} />
          ))}
        </span>

        {/* 1 · You send the list */}
        <div className="wf-scene wf-s0">
          <div className="wf-phone">
            <span className="wf-notch" />
            <span className="wf-finder" />
            <div className="wf-paper">
              <span className="wf-paper-title" />
              {[78, 62, 84, 55, 70, 46].map((w, i) => (
                <span key={i} className="wf-line" style={{ width: `${w}%`, ['--i' as string]: i } as CSSProperties} />
              ))}
              <span className="wf-scan" />
            </div>
            <span className="wf-shutter" />
            <span className="wf-flash" />
          </div>
          <svg className="wf-svg" viewBox="0 0 160 110" preserveAspectRatio="none">
            <path className="wf-arc" pathLength={100} d="M58 38 C 78 18, 96 22, 104 40" />
            {[0, 1, 2].map((i) => (
              <path key={i} className="wf-comet" style={vars({ '--i': i })} pathLength={100} d="M58 38 C 78 18, 96 22, 104 40" />
            ))}
          </svg>
          <span className="wf-plane">
            <Send aria-hidden />
          </span>
          <div className="wf-chip wf-order">
            <span className="wf-chip-icon" style={{ background: 'linear-gradient(135deg, #a66cf5, #5263e0)' }}>
              <ClipboardCheck aria-hidden />
            </span>
            <span className="min-w-0">
              <b>Order received</b>
              <small>Grade 9 · 14 items</small>
            </span>
            <Check className="wf-tick" aria-hidden />
          </div>
        </div>

        {/* 2 · We buy */}
        <div className="wf-scene wf-s1">
          {/* The till: its receipt feeds out a line per item, ticked as the item lands in the bag */}
          <span className="wf-till">
            <span className="wf-receipt">
              {[80, 60, 72, 52, 66].map((w, i) => (
                <i key={i} style={vars({ '--i': i, width: `${w}%` })} />
              ))}
              <b />
            </span>
          </span>
          <span className="wf-bag-back" />
          {ITEMS.map(({ icon: Icon, x, tint }, i) => (
            <span key={i} className="wf-item" style={{ ['--x' as string]: x, ['--i' as string]: i, background: tint } as CSSProperties}>
              <Icon aria-hidden />
            </span>
          ))}
          <span className="wf-bag">
            <ShoppingBag aria-hidden />
          </span>
          <span className="wf-ripple" />
          <span className="wf-dots">
            {ITEMS.map((_, i) => (
              <i key={i} style={vars({ '--i': i })} />
            ))}
          </span>
          <Burst className="wf-burst-bag" />
          <div className="wf-chip wf-bought">
            <Check className="wf-tick wf-tick-solo" aria-hidden />
            <span>
              <b>14 / 14 bought</b>
            </span>
          </div>
        </div>

        {/* 3 · The cover design is picked (the ring moves to navy) */}
        <div className="wf-scene wf-s2">
          <span className="wf-swatches">
            <i style={{ background: 'linear-gradient(160deg, #d6aa78, #9c6e44)' }} />
            <i style={{ background: 'linear-gradient(160deg, #2b3a80, #18224f)' }} />
            <i style={{ background: 'linear-gradient(160deg, #f0a0e0, #965af5)' }} />
            <i style={{ background: 'linear-gradient(160deg, #6ee7b7, #0d9488)' }} />
            <b className="wf-pick" />
          </span>
          {/* A drop of the chosen colour flies to the book, then scissors trim the bottom edge */}
          <span className="wf-blob" />
          <span className="wf-cut" />
          <span className="wf-scissors">
            <Scissors aria-hidden />
          </span>
        </div>

        {/* 5 · The roll the plastic comes off */}
        <div className="wf-scene wf-s4">
          <span className="wf-roll" />
        </div>

        {/* 3–6 · One book: covered, labelled, wrapped, then packed */}
        <div className="wf-printer">
          <Printer aria-hidden />
          <span />
          <i className="wf-led" />
        </div>
        <div className="wf-book">
          <div className="wf-plain">
            <span>CR BOOK</span>
          </div>
          <div className="wf-cover">
            <CoverArt />
            {['tl', 'tr', 'br', 'bl'].map((c, i) => (
              <span key={c} className={`wf-fold wf-fold-${c}`} style={vars({ '--i': i })} />
            ))}
          </div>
          <span className="wf-crease" />
          <span className="wf-press" />
          <div className="wf-label">
            <b>Sanduni Perera</b>
            <small>Visakha Vidyalaya · Grade 9</small>
            <i>
              Subject <em>Science</em>
            </i>
          </div>
          <div className="wf-plastic">
            <span className="wf-spark" style={{ left: '18%', top: '14%' }} />
            <span className="wf-spark" style={{ left: '78%', top: '38%' }} />
            <span className="wf-spark" style={{ left: '30%', top: '86%' }} />
            {[
              [24, 22],
              [70, 30],
              [40, 48],
              [76, 62],
              [22, 74],
              [58, 84],
            ].map(([x, y]) => (
              <span key={`${x}-${y}`} className="wf-bubble" style={vars({ '--f': y / 100, left: `${x}%`, top: `${y}%` })} />
            ))}
          </div>
          <span className="wf-squeegee" />
          <span className="wf-shield">
            <ShieldCheck aria-hidden />
          </span>
        </div>
        <div className="wf-chip wf-tag wf-tag-2">
          <Palette aria-hidden className="wf-tag-icon" />
          <span>
            <b>Classic Academic</b>
            <small>Your cover design</small>
          </span>
        </div>
        <div className="wf-chip wf-tag wf-tag-3">
          <Tag aria-hidden className="wf-tag-icon" />
          <span>
            <b>Name label</b>
            <small>Printed for every book</small>
          </span>
        </div>
        <div className="wf-chip wf-tag wf-tag-4">
          <Sparkles aria-hidden className="wf-tag-icon" />
          <span>
            <b>Heavy-duty glossy</b>
            <small>Lasts the school year</small>
          </span>
        </div>

        {/* 6 · Delivered */}
        <div className="wf-scene wf-s5">
          <svg className="wf-svg" viewBox="0 0 160 110" preserveAspectRatio="none">
            <path className="wf-road-base" d="M46 83 L 126 83" />
            <path className="wf-road" pathLength={100} d="M46 83 L 126 83" />
          </svg>
          <span className="wf-cloud" style={{ left: '20cqw', top: '9cqw' }} />
          <span className="wf-cloud wf-cloud-2" style={{ left: '44cqw', top: '19cqw' }} />
          {[37, 47, 57, 64].map((x, i) => (
            <span key={x} className="wf-tree" style={vars({ '--i': i, '--t': i % 2 ? 0.8 : 1, left: `${x}cqw` })} />
          ))}
          <span className="wf-box">
            <span className="wf-lid" />
            <span className="wf-tape" />
            <small>Sanduni</small>
          </span>
          <span className="wf-truck">
            <Truck aria-hidden />
          </span>
          <span className="wf-house">
            <House aria-hidden />
            <MapPin className="wf-pin" aria-hidden />
          </span>
          <Burst className="wf-burst-home" />
          {/* The parent signs for it on their phone */}
          <span className="wf-sign">
            <svg viewBox="0 0 40 24" preserveAspectRatio="none">
              <path className="wf-sig-line" d="M4 19 H 36" />
              <path className="wf-sig" pathLength={100} d="M5 15 C 8 5, 11 5, 10 14 C 9 19, 14 8, 17 9 C 19 10, 16 16, 20 14 C 23 12, 24 8, 26 12 C 27 15, 30 9, 35 10" />
            </svg>
          </span>
          <div className="wf-chip wf-done">
            <span className="wf-chip-icon" style={{ background: 'linear-gradient(135deg, #6ee7b7, #059669)' }}>
              <Check aria-hidden />
            </span>
            <span>
              <b>Delivered</b>
              <small>Signed for on your phone</small>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
