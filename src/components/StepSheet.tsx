import { Check } from 'lucide-react';
import { forwardRef, useImperativeHandle, useRef, useState } from 'react';
import { playSheetsX } from '../lib/curtain';
import { BrandMark } from './Brand';
import { cx } from './ui';

/* ── Page-turn sheet inside the order panel ──────────────── */

export interface StepSheetHandle {
  /** Slide the sheet over the panel. dir 1 = forward (from the right), -1 = back. */
  cover: (dir: 1 | -1, label: { n: number; title: string }) => Promise<void>;
  reveal: () => Promise<void>;
}

export const StepSheet = forwardRef<StepSheetHandle>(function StepSheet(_, ref) {
  const group = useRef<SVGGElement>(null);
  const kraft = useRef<SVGPathElement>(null);
  const paper = useRef<SVGPathElement>(null);
  const [state, setState] = useState<'idle' | 'covering' | 'covered' | 'revealing'>('idle');
  const [label, setLabel] = useState({ n: 1, title: '' });

  useImperativeHandle(ref, () => ({
    async cover(dir, next) {
      setLabel(next);
      group.current?.setAttribute('transform', dir < 0 ? 'translate(100 0) scale(-1 1)' : '');
      setState('covering');
      await playSheetsX([kraft.current!, paper.current!], 'cover', 420, 70);
      setState('covered');
    },
    async reveal() {
      setState('revealing');
      await playSheetsX([paper.current!, kraft.current!], 'reveal', 520, 80);
      setState('idle');
    },
  }));

  const showLabel = state === 'covering' || state === 'covered';
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 z-20 overflow-hidden rounded-[inherit]"
      style={{ visibility: state === 'idle' ? 'hidden' : 'visible' }}
    >
      <svg className="absolute inset-0 size-full" viewBox="0 0 100 100" preserveAspectRatio="none">
        <defs>
          <linearGradient id="step-paper" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#3a3b43" />
            <stop offset="1" stopColor="#2c2d33" />
          </linearGradient>
        </defs>
        <g ref={group}>
          <path ref={kraft} fill="#b5875a" d="M100 0 H100 V100 H100 Z" />
          <path ref={paper} fill="url(#step-paper)" d="M100 0 H100 V100 H100 Z" />
        </g>
      </svg>
      {/* Chapter title for the step being turned to, kept near the top of the screen */}
      <div
        className="absolute inset-x-0 flex flex-col items-center gap-2 text-center transition-[opacity,transform] duration-300"
        style={{
          top: 'clamp(6rem, 28vh, 40%)',
          opacity: showLabel ? 1 : 0,
          transform: showLabel ? 'none' : 'translateY(-10px)',
          transitionDelay: state === 'covering' ? '200ms' : '0ms',
        }}
      >
        <span className="text-grad-warm font-display text-7xl leading-none font-semibold">{label.n}</span>
        <span className="font-display text-xl font-medium text-white">{label.title}</span>
      </div>
    </div>
  );
});

/* ── Route stepper: a wavy line with a book riding to the current step ── */

const WAVE = 'M0 6 C33 -2 67 14 100 6 S167 -2 200 6 S267 14 300 6';

export function StepRoute({
  steps,
  step,
  onGo,
}: {
  steps: { n: number; short: string }[];
  step: number;
  onGo: (n: number) => void;
}) {
  const last = steps.length;
  const pct = ((step - 1) / (last - 1)) * 100;
  const colPct = 100 / last;
  const riderLeft = `${colPct / 2 + (step - 1) * colPct}%`;
  const track = { left: `${colPct / 2}%`, width: `${100 - colPct}%` };

  return (
    <ol className="relative mt-6 grid" style={{ gridTemplateColumns: `repeat(${last}, minmax(0, 1fr))` }}>
      {/* the dashed route, then the travelled part in gradient, revealed left to right */}
      <svg aria-hidden className="pointer-events-none absolute top-3.5 h-3 overflow-visible" style={track} viewBox="0 0 300 12" preserveAspectRatio="none">
        <path d={WAVE} fill="none" stroke="rgb(255 255 255 / 0.16)" strokeWidth="2" strokeDasharray="3 6" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      </svg>
      <svg
        aria-hidden
        className="pointer-events-none absolute top-3.5 h-3 overflow-visible transition-[clip-path] duration-[900ms] ease-out-expo"
        style={{ ...track, clipPath: `inset(-50% ${100 - pct}% -50% -5%)` }}
        viewBox="0 0 300 12"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="route-grad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#c47cf5" />
            <stop offset="0.5" stopColor="#8b93f5" />
            <stop offset="1" stopColor="#5fe0cf" />
          </linearGradient>
        </defs>
        <path d={WAVE} fill="none" stroke="url(#route-grad)" strokeWidth="3" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      </svg>

      {steps.map((s) => {
        const done = s.n < step;
        const current = s.n === step;
        return (
          <li key={s.n} className="relative flex flex-col items-center">
            <button
              type="button"
              onClick={() => !current && onGo(s.n)}
              aria-current={current ? 'step' : undefined}
              aria-label={`Step ${s.n}: ${s.short}${done ? ' (done)' : ''}`}
              className="group flex flex-col items-center gap-2 rounded-xl px-1 pb-1"
            >
              <span
                className={cx(
                  'relative z-[1] flex size-10 items-center justify-center rounded-full text-sm font-medium transition-all duration-500',
                  done && 'bg-gradient-to-br from-glow-violet to-brand-500 text-white shadow-[0_0_16px_-4px_rgb(166_108_245/0.9)]',
                  current && 'bg-transparent',
                  !done && !current && 'bg-[#2c2d33] text-ink-300 ring-1 ring-white/15 group-hover:ring-white/30',
                )}
              >
                {done ? <Check className="size-4" strokeWidth={3} aria-hidden /> : current ? null : s.n}
              </span>
              <span className={cx('text-xs transition-colors sm:text-sm', current ? 'font-medium text-white' : 'text-ink-300 group-hover:text-ink-100')}>
                {s.short}
              </span>
            </button>
          </li>
        );
      })}

      {/* the rider: a little BookReady book that hops to the current step */}
      <span
        aria-hidden
        className="pointer-events-none absolute top-0 z-[2] -translate-x-1/2 transition-[left] duration-[800ms] ease-out-expo"
        style={{ left: riderLeft }}
      >
        <span key={step} className="rider-hop flex size-10 items-center justify-center rounded-full bg-night-950 shadow-[0_0_0_2px_rgb(125_140_240/0.8),0_0_22px_-2px_rgb(125_140_240/0.9)]">
          <BrandMark className="size-7" />
        </span>
      </span>
    </ol>
  );
}
