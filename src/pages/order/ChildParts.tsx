import { Check, Eraser, Keyboard, Package, Palette, PenLine, Pencil, Plus, Ruler, Sandwich, Scissors } from 'lucide-react';
import type { ReactNode } from 'react';
import { DashedFrame } from '../../components/FileUploader';
import { cx } from '../../components/ui';
import type { ServiceType } from '../../lib/types';

/* ── Service choice: two illustrated cards ───────────────── */

/** A kraft shopping bag with books sticking out. */
function BagArt() {
  return (
    <svg viewBox="0 0 120 84" className="h-full w-full" aria-hidden>
      <ellipse cx="60" cy="78" rx="34" ry="4" fill="rgb(0 0 0 / 0.35)" />
      <g className="svc-books">
        <rect x="38" y="14" width="14" height="34" rx="2" fill="#5263e0" transform="rotate(-12 45 31)" />
        <rect x="53" y="8" width="14" height="40" rx="2" fill="#1c2554" />
        <rect x="56" y="16" width="8" height="5" rx="1" fill="#fff" />
        <rect x="68" y="14" width="13" height="34" rx="2" fill="#e05a9c" transform="rotate(10 74 31)" />
      </g>
      <path d="M30 34h60l-4 42H34z" fill="#b5875a" />
      <path d="M30 34h60l-1 8H31z" fill="#9c6e44" />
      <path d="M46 40c0-12 28-12 28 0" fill="none" stroke="#7e5636" strokeWidth="3" strokeLinecap="round" />
      <rect x="49" y="52" width="22" height="12" rx="2" fill="#efe1d0" />
      <rect x="52" y="56" width="16" height="2" rx="1" fill="#7e5636" />
      <rect x="52" y="60" width="10" height="1.6" rx="0.8" fill="#cda67c" />
      <path className="svc-spark" d="M98 14l1.6 4 4 1.6-4 1.6-1.6 4-1.6-4-4-1.6 4-1.6z" fill="#5fe0cf" />
      <path className="svc-spark" style={{ animationDelay: '0.6s' }} d="M20 26l1.2 3 3 1.2-3 1.2-1.2 3-1.2-3-3-1.2 3-1.2z" fill="#c47cf5" />
    </svg>
  );
}

/** Your own book, being wrapped in kraft paper and labelled. */
function WrapArt() {
  return (
    <svg viewBox="0 0 120 84" className="h-full w-full" aria-hidden>
      <ellipse cx="60" cy="78" rx="34" ry="4" fill="rgb(0 0 0 / 0.35)" />
      <rect x="36" y="10" width="40" height="62" rx="4" fill="#3e6fb8" />
      <rect x="36" y="10" width="7" height="62" rx="3" fill="#24346e" />
      {/* kraft sheet folding over the book */}
      <path className="svc-wrap" d="M52 6h34l-6 70H46z" fill="#b5875a" />
      <path className="svc-wrap" d="M52 6l-6 70" stroke="#7e5636" strokeWidth="1.5" />
      <rect x="54" y="32" width="24" height="13" rx="2" fill="#fff" transform="rotate(-4 66 38)" />
      <rect x="57" y="36" width="16" height="2.2" rx="1.1" fill="#1c2554" transform="rotate(-4 66 38)" />
      <rect x="57" y="40" width="10" height="1.8" rx="0.9" fill="#8e98c9" transform="rotate(-4 66 38)" />
      <path d="M92 22c8 8 8 22 0 30" fill="none" stroke="#5fe0cf" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M88 50l4 3 3-4" fill="none" stroke="#5fe0cf" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <path className="svc-spark" d="M24 18l1.6 4 4 1.6-4 1.6-1.6 4-1.6-4-4-1.6 4-1.6z" fill="#e0c6a6" />
    </svg>
  );
}

const SERVICES: { value: ServiceType; title: string; tag: string; body: string; art: ReactNode }[] = [
  { value: 'full_package', title: 'Full package', tag: 'We shop for you', body: 'We buy the books and stationery, then cover and label them.', art: <BagArt /> },
  { value: 'covering_only', title: 'Covering only', tag: 'You have the books', body: 'You already have the books. We collect, cover and label them.', art: <WrapArt /> },
];

export function ServiceChoice({ value, onChange }: { value: ServiceType; onChange: (v: ServiceType) => void }) {
  return (
    <div role="radiogroup" aria-label="Service type" className="grid gap-3 sm:grid-cols-2">
      {SERVICES.map((s) => {
        const active = s.value === value;
        return (
          <button
            key={s.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(s.value)}
            className={cx(
              'svc-card group relative flex flex-col overflow-hidden rounded-[1.25rem] p-4 text-left transition-all duration-500 ease-out-expo',
              active
                ? 'card-edge bg-gradient-to-b from-brand-500/20 to-glow-violet/5 shadow-[0_18px_40px_-18px_rgb(125_140_240/0.8)]'
                : 'bg-night-850 ring-1 ring-white/10 hover:-translate-y-0.5 hover:ring-white/25',
            )}
          >
            <span
              aria-hidden
              className={cx(
                'absolute top-3 right-3 flex size-7 items-center justify-center rounded-full transition-all duration-500 ease-out-expo',
                active ? 'scale-100 bg-emerald-400 text-night-950 shadow-[0_0_14px_rgb(52_211_153/0.7)]' : 'scale-90 ring-2 ring-white/20',
              )}
            >
              {active && <Check className="size-4" strokeWidth={3} />}
            </span>
            <span
              className={cx(
                'svc-art mx-auto block h-24 w-36 transition-all duration-500 ease-out-expo',
                active ? '-translate-y-1 scale-105' : 'opacity-70 grayscale-[35%] group-hover:opacity-100 group-hover:grayscale-0',
              )}
            >
              {s.art}
            </span>
            <span className="mt-3 flex flex-wrap items-center gap-2">
              <span className="text-lg font-medium text-white">{s.title}</span>
              <span
                className={cx(
                  'rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors',
                  active ? 'bg-white/12 text-white' : 'bg-white/6 text-ink-300',
                )}
              >
                {s.tag}
              </span>
            </span>
            <span className="mt-1 text-sm text-ink-200">{s.body}</span>
          </button>
        );
      })}
    </div>
  );
}

/* ── Extra stationery: icon chips ────────────────────────── */

const ADDON_ICONS: Record<string, typeof Package> = {
  'Blue/Black Pens': PenLine,
  Pencils: Pencil,
  'Erasers & Sharpeners': Eraser,
  'Color Pencils/Pastels': Palette,
  'Ruler & Geometry Box': Ruler,
  'Glue/Scissors': Scissors,
  'Lunch Box/Water Bottle': Sandwich,
};

export function AddonChips({ items, selected, onToggle }: { items: string[]; selected: string[]; onToggle: (a: string) => void }) {
  return (
    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
      {items.map((a) => {
        const active = selected.includes(a);
        const Icon = ADDON_ICONS[a] ?? Package;
        return (
          <button
            key={a}
            type="button"
            aria-pressed={active}
            onClick={() => onToggle(a)}
            className={cx(
              'group relative flex min-h-14 items-center gap-2.5 rounded-2xl p-2 pr-2.5 text-left transition-all duration-300 ease-out-expo sm:gap-3',
              active
                ? 'bg-gradient-to-br from-brand-500/25 to-glow-violet/10 ring-1 ring-brand-300/60 shadow-[0_0_24px_-10px_rgb(125_140_240/0.9)]'
                : 'bg-night-850 ring-1 ring-white/10 hover:-translate-y-0.5 hover:ring-white/25',
            )}
          >
            {/* round violet orb, the same look as the finished steps on the route stepper */}
            <span
              className={cx(
                'addon-orb relative flex size-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-glow-violet to-brand-500 text-white transition-all duration-300 ease-out-expo',
                active
                  ? 'scale-110 shadow-[inset_0_1px_0_rgb(255_255_255/0.35),0_0_0_3px_rgb(166_108_245/0.22),0_0_20px_-2px_rgb(166_108_245/0.95)]'
                  : 'opacity-80 saturate-[0.85] shadow-[inset_0_1px_0_rgb(255_255_255/0.3),0_0_14px_-6px_rgb(166_108_245/0.8)] group-hover:opacity-100 group-hover:saturate-100 group-hover:shadow-[inset_0_1px_0_rgb(255_255_255/0.35),0_0_18px_-4px_rgb(166_108_245/0.9)]',
              )}
            >
              <Icon className={cx('size-[1.15rem] transition-transform duration-300 ease-out-expo', active ? 'rotate-[-8deg] scale-110' : 'group-hover:rotate-[-8deg]')} strokeWidth={2.25} aria-hidden />
            </span>
            {/* a zero-width space after each slash lets long names wrap there */}
            <span className="min-w-0 flex-1 text-sm leading-tight font-medium break-words text-white">{a.replace(/\//g, '/\u200b')}</span>
            <span
              aria-hidden
              className={cx(
                'absolute -top-1.5 -right-1.5 flex size-6 items-center justify-center rounded-full bg-emerald-400 text-night-950 shadow-[0_0_12px_rgb(52_211_153/0.6)] ring-2 ring-[#2c2d33] transition-all duration-300 ease-out-expo',
                active ? 'scale-100 opacity-100' : 'scale-50 opacity-0',
              )}
            >
              <Check className="size-3.5" strokeWidth={3.5} />
            </span>
          </button>
        );
      })}
    </div>
  );
}

/* ── Action rows: type items, add a child ────────────────── */

export function TypeItemsRow({ hasItems, onClick }: { hasItems: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex w-full items-center gap-3 rounded-2xl bg-night-850 p-3 text-left ring-1 ring-white/10 transition-all duration-300 hover:ring-white/25 sm:w-auto sm:pr-5"
    >
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-400/30 to-glow-teal/20 text-white ring-1 ring-white/10 transition-transform duration-300 group-hover:rotate-[-6deg]">
        {hasItems ? <Plus className="size-5" aria-hidden /> : <Keyboard className="size-5" aria-hidden />}
      </span>
      <span>
        <span className="block font-medium text-white">{hasItems ? 'Add another item' : 'Type items instead'}</span>
        <span className="block text-xs text-ink-300">{hasItems ? 'Pick from the list or type your own' : 'No photo? Add books and items by name'}</span>
      </span>
    </button>
  );
}

/** Two little children with a plus: the "add another child" card. */
function KidsArt() {
  return (
    <svg viewBox="0 0 76 44" className="h-11 w-[4.75rem] shrink-0" aria-hidden>
      <g className="kid-a">
        <circle cx="20" cy="14" r="8" fill="#e0c6a6" />
        <path d="M6 42c0-9 6-15 14-15s14 6 14 15z" fill="#b5875a" />
      </g>
      <g className="kid-b">
        <circle cx="42" cy="12" r="9" fill="#c3cbf7" />
        <path d="M26 42c0-10 7-17 16-17s16 7 16 17z" fill="#5263e0" />
      </g>
      <g className="kid-plus">
        <circle cx="64" cy="30" r="10" fill="url(#kid-plus-g)" />
        <path d="M64 25v10M59 30h10" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
      </g>
      <defs>
        <linearGradient id="kid-plus-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#c47cf5" />
          <stop offset="1" stopColor="#5fe0cf" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function AddChildCard({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="add-child group relative flex w-full items-center justify-center gap-4 rounded-[1.25rem] p-5 text-left transition-colors hover:bg-white/[0.04]">
      <DashedFrame radius={20} />
      <KidsArt />
      <span>
        <span className="block font-medium text-white">Add another child</span>
        <span className="block text-sm text-ink-300">Same delivery, one order. Each child gets their own labels.</span>
      </span>
    </button>
  );
}
