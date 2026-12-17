import { BookOpen, Camera, Check, ClipboardCheck, Globe2, House, MapPin, NotebookPen, Palette, Pause, PenLine, Play, Printer, Ruler, ShoppingBag, Sparkles, Tag, Truck } from 'lucide-react';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { siteConfig } from '../config/siteConfig';
import { cx } from './ui';

/*
 * Hero showcase: how an order goes, as six short animated scenes in one glass card (owner asked
 * for a modern, animated "our workflow" in the style of Apple / Google / Microsoft product pages).
 * You send the list → we buy everything → cover each book → print the name label → wrap it in
 * plastic → deliver. One book carries through the cover, label, wrap and delivery scenes, so it
 * changes in place. A step bar fills as each scene plays (click a step to jump; pause button).
 *
 * The scenes are CSS keyed to `data-stage` on the root (styles in index.css, `.wf-*`); sizes are
 * in container units (cqw) of the stage, so the whole picture scales with the card. Autoplay runs
 * only while the card is on screen and the tab is visible. Reduced motion: no autoplay, every
 * scene shown in its finished state.
 */

const STEPS = [
  { icon: Camera, short: 'Order', title: 'You send the list', body: 'Snap the school’s book list on your phone. That’s your part done.', ms: 4400 },
  { icon: ShoppingBag, short: 'Buy', title: 'We buy every book and item', body: 'Textbooks, exercise books, pens, the geometry box: everything on the list.', ms: 4200 },
  { icon: Palette, short: 'Cover', title: 'We cover each one', body: 'In the design you picked, or the school’s plain paper, corners folded neatly.', ms: 3800 },
  { icon: Tag, short: 'Label', title: 'We print your child’s name label', body: 'Name, school, grade and subject, printed and stuck on every book.', ms: 4000 },
  { icon: Sparkles, short: 'Wrap', title: 'We wrap it in plastic', body: 'Clear, heavy-duty glossy or matte, so it lasts the whole school year.', ms: 3800 },
  { icon: Truck, short: 'Deliver', title: 'Delivered to your door', body: `Packed by child and brought to you in ${siteConfig.serviceArea}. You sign on your phone.`, ms: 5200 },
] as const;

const ITEMS = [
  { icon: NotebookPen, x: 26, tint: 'linear-gradient(135deg, #38bdf8, #5263e0)' },
  { icon: BookOpen, x: 38, tint: 'linear-gradient(135deg, #a66cf5, #e05a9c)' },
  { icon: PenLine, x: 50, tint: 'linear-gradient(135deg, #6ee7b7, #0d9488)' },
  { icon: Ruler, x: 62, tint: 'linear-gradient(135deg, #fcd34d, #9c6e44)' },
  { icon: Globe2, x: 74, tint: 'linear-gradient(135deg, #fb7185, #e05a9c)' },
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
  const fills = useRef<(HTMLSpanElement | null)[]>([]);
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

  // The clock: fills the active step's bar and moves on when it is full.
  useEffect(() => {
    const fill = fills.current[stage];
    if (fill) fill.style.transform = `scaleX(${Math.min(1, elapsed.current / STEPS[stage].ms)})`;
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
      const p = elapsed.current / STEPS[stage].ms;
      if (fill) fill.style.transform = `scaleX(${Math.min(1, p)})`;
      if (p >= 1) {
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

  const go = (i: number) => {
    elapsed.current = 0;
    setStage(i);
  };
  const step = STEPS[stage];
  const paused = !playing || !inView;

  return (
    <div
      ref={root}
      className={cx('card glass wf rounded-[1.75rem] p-3 sm:p-4', className)}
      data-stage={stage}
      data-paused={paused || undefined}
    >
      <div className="relative z-[1] flex items-start justify-between gap-4 px-2 pt-1.5 pb-4 sm:px-3">
        <div className="min-w-0">
          <p className="text-grad text-sm font-medium">How BookReady works</p>
          <p key={`t${stage}`} className="wf-swap mt-1.5 text-xl leading-tight font-medium text-white sm:text-2xl">
            {step.title}
          </p>
          <p key={`b${stage}`} className="wf-swap wf-swap-late mt-1.5 min-h-[2.8em] text-sm leading-snug text-ink-200">
            {step.body}
          </p>
        </div>
        <span className="shrink-0 pt-0.5 font-display text-sm font-medium text-ink-300 tabular-nums" aria-hidden>
          <span className="text-white">{String(stage + 1).padStart(2, '0')}</span> / {String(STEPS.length).padStart(2, '0')}
        </span>
      </div>

      {/* The picture (decorative: the title and the step bar say the same in words) */}
      <div className="wf-stage" aria-hidden>
        {/* 1 · You send the list */}
        <div className="wf-scene wf-s0">
          <div className="wf-phone">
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
          </svg>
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
          <span className="wf-bag-back" />
          {ITEMS.map(({ icon: Icon, x, tint }, i) => (
            <span key={i} className="wf-item" style={{ ['--x' as string]: x, ['--i' as string]: i, background: tint } as CSSProperties}>
              <Icon aria-hidden />
            </span>
          ))}
          <span className="wf-bag">
            <ShoppingBag aria-hidden />
          </span>
          <div className="wf-chip wf-bought">
            <Check className="wf-tick wf-tick-solo" aria-hidden />
            <span>
              <b>14 / 14 bought</b>
            </span>
          </div>
        </div>

        {/* 3–6 · One book: covered, labelled, wrapped, then packed */}
        <div className="wf-printer">
          <Printer aria-hidden />
          <span />
        </div>
        <div className="wf-book">
          <div className="wf-plain">
            <span>CR BOOK</span>
          </div>
          <div className="wf-cover">
            <CoverArt />
          </div>
          <span className="wf-crease" />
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
          </div>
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
          <span className="wf-box">
            <span className="wf-lid" />
            <small>Sanduni</small>
          </span>
          <span className="wf-truck">
            <Truck aria-hidden />
          </span>
          <span className="wf-house">
            <House aria-hidden />
            <MapPin className="wf-pin" aria-hidden />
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

      {/* Step bar */}
      <div className="relative z-[1] mt-3 flex items-center gap-2 px-1">
        <ol className="grid flex-1 grid-cols-6 gap-1.5" aria-label="How an order goes">
          {STEPS.map(({ icon: Icon, short, title }, i) => (
            <li key={short}>
              <button
                type="button"
                onClick={() => go(i)}
                aria-current={i === stage ? 'step' : undefined}
                aria-label={`Step ${i + 1}: ${title}`}
                className={cx('wf-step group', i === stage && 'is-on', i < stage && 'is-done')}
              >
                <span className="wf-bar">
                  <span ref={(el) => void (fills.current[i] = el)} style={{ transform: `scaleX(${i < stage ? 1 : 0})` }} />
                </span>
                <span className="flex items-center justify-center gap-1 md:justify-start">
                  <Icon className="size-4 shrink-0" aria-hidden />
                  <span className="hidden truncate text-[0.78rem] font-medium md:inline">{short}</span>
                </span>
              </button>
            </li>
          ))}
        </ol>
        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          className="flex size-9 shrink-0 items-center justify-center rounded-full text-ink-200 ring-1 ring-white/10 transition-colors hover:bg-white/8 hover:text-white"
          aria-label={playing ? 'Pause the animation' : 'Play the animation'}
        >
          {playing ? <Pause className="size-4" aria-hidden /> : <Play className="size-4" aria-hidden />}
        </button>
      </div>
    </div>
  );
}
