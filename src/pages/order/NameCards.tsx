import { Check, ChevronLeft, ChevronRight, Eye, LayoutGrid, Minus, Plus, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { NameCard } from '../../components/namecards/NameCard';
import { CARD_CHOICES } from '../../components/namecards/themes';
import { Button, Toggle, cx } from '../../components/ui';
import { siteConfig } from '../../config/siteConfig';
import { MAX_PER_SUBJECT, addSubject, classLine, countCards, expandSubjects } from '../../lib/labels';
import type { ChildDraft } from '../../lib/orders';
import type { LabelSubject } from '../../lib/types';

/* ── Books to label ──────────────────────────────────────── */

const stepClass = 'flex size-9 items-center justify-center rounded-full text-white transition-colors hover:bg-white/15 disabled:opacity-40';

/** Tap a subject to add a book, then use − and + for how many. */
export function BooksToLabel({ value, onChange }: { value: LabelSubject[]; onChange: (v: LabelSubject[]) => void }) {
  const [other, setOther] = useState('');
  const own = value.filter((s) => !siteConfig.labelSubjects.some((n) => n.toLowerCase() === s.name.toLowerCase())).map((s) => s.name);
  const total = countCards(value);

  function addOther() {
    if (!other.trim()) return;
    onChange(addSubject(value, other.slice(0, 40), 1));
    setOther('');
  }

  return (
    <div>
      <ul className="flex flex-wrap gap-2.5">
        {[...siteConfig.labelSubjects, ...own].map((name) => {
          const qty = value.find((s) => s.name.toLowerCase() === name.toLowerCase())?.qty ?? 0;
          if (!qty)
            return (
              <li key={name}>
                <button
                  type="button"
                  onClick={() => onChange(addSubject(value, name, 1))}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-night-850 pr-4 pl-3 text-[0.95rem] font-medium text-ink-100 ring-1 ring-white/12 transition-colors ring-inset hover:text-white hover:ring-white/30"
                >
                  <Plus className="size-4 text-ink-300" aria-hidden /> {name}
                </button>
              </li>
            );
          return (
            <li
              key={name}
              className="inline-flex min-h-11 items-center rounded-full bg-brand-500/20 pl-4 font-medium text-white shadow-[0_0_20px_-6px_rgb(125_140_240/0.7)] ring-1 ring-brand-300/70 ring-inset"
            >
              <span className="mr-1 text-[0.95rem]">{name}</span>
              <button type="button" className={stepClass} onClick={() => onChange(addSubject(value, name, -1))} aria-label={`One less ${name} book`}>
                <Minus className="size-4" aria-hidden />
              </button>
              <span className="w-5 text-center tabular-nums" aria-live="polite" aria-label={`${qty} ${name}`}>
                {qty}
              </span>
              <button
                type="button"
                className={cx(stepClass, 'mr-1')}
                disabled={qty >= MAX_PER_SUBJECT}
                onClick={() => onChange(addSubject(value, name, 1))}
                aria-label={`One more ${name} book`}
              >
                <Plus className="size-4" aria-hidden />
              </button>
            </li>
          );
        })}
      </ul>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div className="flex w-full gap-2 sm:w-auto">
          <input
            aria-label="Another subject"
            placeholder="Another subject"
            maxLength={40}
            value={other}
            onChange={(e) => setOther(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addOther();
              }
            }}
            className="h-11 min-w-0 flex-1 rounded-xl px-3.5 text-white ring-1 ring-white/12 ring-inset placeholder:text-ink-400 focus:ring-2 focus:ring-brand-400 focus:outline-none sm:w-56"
          />
          <Button variant="secondary" disabled={!other.trim()} onClick={addOther}>
            Add
          </Button>
        </div>
        <p className="text-sm text-ink-200" role="status">
          {total ? `${total} book${total === 1 ? '' : 's'} to label` : 'Not sure? Skip this and we’ll read your photo.'}
        </p>
      </div>
    </div>
  );
}

/* ── Template picker ─────────────────────────────────────── */

const SAMPLE = ['Sinhala', 'Mathematics', 'Environment Studies', 'English', 'Religion', 'Art', 'Science', 'Music'];

interface CardSet {
  name: string;
  className: string;
  school: string;
  index: string;
  subjects: string[];
  /** No subjects picked yet, so these are examples. */
  sample: boolean;
}

function useCardSet(child: ChildDraft): CardSet {
  const { child_name, grade, class_section, school_name, index_number, label_subjects, label_subject_mode } = child;
  return useMemo(() => {
    const names = expandSubjects(label_subjects);
    const sample = !names.length;
    const subjects = (sample ? SAMPLE : names).map((s) => (label_subject_mode === 'blank' ? '' : s));
    return { name: child_name, className: classLine(grade, class_section), school: school_name, index: index_number, subjects, sample };
  }, [child_name, grade, class_section, school_name, index_number, label_subjects, label_subject_mode]);
}

const choiceName = (id: string) => CARD_CHOICES.find((c) => c.id === id)?.name ?? '';
const setTitle = ({ sample, subjects }: CardSet) => (sample ? 'Example cards' : `${subjects.length} card${subjects.length === 1 ? '' : 's'}`);

function Cards({ set, theme, limit }: { set: CardSet; theme: string; limit?: number }) {
  const { subjects, sample: _sample, ...data } = set;
  return (
    <>
      {subjects.slice(0, limit).map((subject, i) => (
        <NameCard key={i} {...data} theme={theme} i={i} subject={subject} svgClass="block w-full drop-shadow-[0_6px_14px_rgb(0_0_0/0.35)]" />
      ))}
    </>
  );
}

/** Designs shown before "Show all": a screen or two on a phone. Plain is always among them. */
const FIRST = 12;

const POP_MAX = 12;

/** Desktop: the whole set floats beside the thumbnail while the mouse rests on it. It never catches the mouse. */
function HoverSet({ set, theme, at }: { set: CardSet; theme: string; at: DOMRect }) {
  const shown = Math.min(set.subjects.length, POP_MAX);
  const cols = shown <= 2 ? shown : shown <= 4 ? 2 : shown <= 9 ? 3 : 4;
  const rows = Math.ceil(shown / cols);
  const gap = 14;
  // Take the side with more room, and shrink the cards if the set would still be too tall for it.
  const above = at.top > window.innerHeight - at.bottom;
  const room = (above ? at.top : window.innerHeight - at.bottom) - 100;
  const card = Math.max(110, Math.min(cols === 4 ? 190 : 230, ((room / rows - gap) * 9) / 4));
  const width = Math.min(window.innerWidth - 24, cols * card + (cols - 1) * gap + 40);
  const left = Math.min(Math.max(12, at.left + at.width / 2 - width / 2), window.innerWidth - width - 12);
  return createPortal(
    <div
      aria-hidden
      className="name-pop pointer-events-none fixed z-[60] rounded-2xl bg-[#1d1e29]/95 p-5 shadow-[0_30px_80px_-20px_rgb(0_0_0/0.9)] ring-1 ring-white/15 backdrop-blur-md"
      style={{ width, left, ...(above ? { bottom: window.innerHeight - at.top + 10 } : { top: at.bottom + 10 }) }}
    >
      <p className="mb-3.5 flex items-baseline justify-between gap-4 text-sm">
        <span className="font-medium text-white">{choiceName(theme)}</span>
        <span className="text-ink-200">
          {setTitle(set)}
          {set.subjects.length > POP_MAX && `, first ${POP_MAX} shown`}
        </span>
      </p>
      <div className="grid" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gap }}>
        <Cards set={set} theme={theme} limit={POP_MAX} />
      </div>
    </div>,
    document.body,
  );
}

/** Every card in the set: full screen on phones, a window on larger screens. Step through the designs with the arrows. */
function FullSet({ set, start, chosen, onUse, onClose }: { set: CardSet; start: string; chosen: string; onUse: (id: string) => void; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const [theme, setTheme] = useState(start);

  useEffect(() => {
    const dialog = ref.current;
    const root = document.documentElement;
    // Keep the scrollbar’s space while it is hidden, so the page behind does not jump sideways.
    root.style.scrollbarGutter = 'stable';
    dialog?.showModal();
    root.style.overflow = 'hidden';
    return () => {
      root.style.overflow = '';
      root.style.scrollbarGutter = '';
      dialog?.close();
    };
  }, []);

  const step = (d: number) => {
    const at = CARD_CHOICES.findIndex((c) => c.id === theme);
    setTheme(CARD_CHOICES[(at + d + CARD_CHOICES.length) % CARD_CHOICES.length].id);
    scroller.current?.scrollTo({ top: 0 });
  };
  const arrow = 'flex size-11 shrink-0 items-center justify-center rounded-full bg-white/8 text-white ring-1 ring-white/12 ring-inset hover:bg-white/15';

  return createPortal(
    <dialog
      ref={ref}
      aria-labelledby="full-set-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="name-dialog m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden bg-[#1d1e29] p-0 text-ink-100 backdrop:bg-black/70 sm:m-auto sm:h-fit sm:max-h-[88dvh] sm:w-[min(56rem,calc(100vw-3rem))] sm:rounded-3xl sm:ring-1 sm:ring-white/12"
    >
      <div className="flex h-full max-h-[inherit] flex-col sm:h-auto">
        <div className="flex items-center gap-3 border-b border-white/8 p-4 sm:px-6">
          <button type="button" className={arrow} onClick={() => step(-1)} aria-label="Previous design">
            <ChevronLeft className="size-5" aria-hidden />
          </button>
          <div className="min-w-0 flex-1 text-center" aria-live="polite">
            <h2 id="full-set-title" className="truncate text-lg font-medium text-white">
              {choiceName(theme)}
            </h2>
            <p className="text-sm text-ink-200">{setTitle(set)}</p>
          </div>
          <button type="button" className={arrow} onClick={() => step(1)} aria-label="Next design">
            <ChevronRight className="size-5" aria-hidden />
          </button>
        </div>
        <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6">
          {set.sample && <p className="mb-4 text-center text-sm text-ink-200">Pick subjects under “Books to label” to see your child’s own set.</p>}
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
            <Cards set={set} theme={theme} />
          </div>
        </div>
        <div className="flex gap-3 border-t border-white/8 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:justify-end sm:px-6">
          <Button variant="secondary" icon={<X className="size-4" aria-hidden />} onClick={onClose}>
            Close
          </Button>
          <Button
            className="flex-1 sm:flex-none"
            icon={<Check className="size-4" aria-hidden />}
            onClick={() => {
              onUse(theme);
              onClose();
            }}
          >
            {theme === chosen ? 'Keep this design' : 'Use this design'}
          </Button>
        </div>
      </div>
    </dialog>,
    document.body,
  );
}

export function NameCardPicker({ child, onChange }: { child: ChildDraft; onChange: (patch: Partial<ChildDraft>) => void }) {
  const set = useCardSet(child);
  const [hover, setHover] = useState<{ theme: string; at: DOMRect } | null>(null);
  const [full, setFull] = useState<string | null>(null);
  const [all, setAll] = useState(false);
  const wait = useRef(0);
  const touch = useRef(false);

  const hide = () => {
    window.clearTimeout(wait.current);
    setHover(null);
  };
  // The popup is pinned to where the thumbnail was, so it goes away on scroll.
  useEffect(() => {
    window.addEventListener('scroll', hide, { passive: true });
    return () => {
      window.removeEventListener('scroll', hide);
      window.clearTimeout(wait.current);
    };
  }, []);

  const { subjects, sample: _sample, ...data } = set;
  const pick = (id: string) => onChange({ name_card: id });
  const plain = CARD_CHOICES[CARD_CHOICES.length - 1];
  const first = [...CARD_CHOICES.slice(0, FIRST - 1), plain];
  // A design picked from further down stays in sight when the list is short.
  const picked = CARD_CHOICES.find((c) => c.id === child.name_card);
  if (picked && !first.includes(picked)) first[FIRST - 2] = picked;
  const choices = all ? CARD_CHOICES : first;

  return (
    <div>
      <div role="radiogroup" aria-label="Name card design" className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
        {choices.map((c) => {
          const active = child.name_card === c.id;
          const show = (el: HTMLElement, delay: number) => {
            window.clearTimeout(wait.current);
            wait.current = window.setTimeout(() => setHover({ theme: c.id, at: el.getBoundingClientRect() }), delay);
          };
          return (
            <button
              key={c.id}
              type="button"
              role="radio"
              aria-checked={active}
              onPointerDown={(e) => {
                touch.current = e.pointerType !== 'mouse';
              }}
              onPointerEnter={(e) => e.pointerType === 'mouse' && show(e.currentTarget, hover ? 60 : 220)}
              onPointerLeave={hide}
              onFocus={(e) => e.currentTarget.matches(':focus-visible') && !touch.current && show(e.currentTarget, 220)}
              onBlur={hide}
              onClick={() => {
                // No hover on a phone, so a tap opens the whole set and "Use this design" picks it.
                if (touch.current) {
                  touch.current = false;
                  hide();
                  setFull(c.id);
                } else pick(c.id);
              }}
              className={cx(
                'group relative rounded-2xl p-2.5 text-left transition-all duration-300 ease-out-expo sm:p-3',
                active
                  ? 'bg-brand-500/20 shadow-[0_0_28px_-10px_rgb(125_140_240/0.9)] ring-2 ring-brand-300'
                  : 'bg-night-850 ring-1 ring-white/10 hover:-translate-y-0.5 hover:ring-white/30',
              )}
            >
              <NameCard {...data} theme={c.id} subject={subjects[0]} svgClass="block w-full" />
              <span className="mt-2.5 block px-0.5">
                <span className="block text-[0.95rem] leading-tight font-medium text-white">{c.name}</span>
                <span className="mt-0.5 block text-xs text-ink-200">{c.hint}</span>
              </span>
              {active && (
                <span
                  aria-hidden
                  className="absolute -top-2 -right-2 flex size-7 items-center justify-center rounded-full bg-emerald-400 text-night-950 shadow-[0_0_12px_rgb(52_211_153/0.6)] ring-2 ring-[#2c2d33]"
                >
                  <Check className="size-4" strokeWidth={3} />
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
        <Button variant="secondary" size="sm" icon={<Eye className="size-4" aria-hidden />} onClick={() => setFull(child.name_card)}>
          {set.sample ? 'See example cards' : `See all ${subjects.length} card${subjects.length === 1 ? '' : 's'}`}
        </Button>
        <Button variant="secondary" size="sm" icon={<LayoutGrid className="size-4" aria-hidden />} onClick={() => setAll(!all)} aria-expanded={all}>
          {all ? 'Show fewer designs' : `Show all ${CARD_CHOICES.length} designs`}
        </Button>
      </div>

      <div className="mt-6 rounded-2xl bg-night-850 px-4 py-3 ring-1 ring-white/10">
        <Toggle
          label="Print the subject on each card"
          description="Turn off to leave the line blank, so your child can write it in."
          checked={child.label_subject_mode === 'preprint'}
          onChange={(on) => onChange({ label_subject_mode: on ? 'preprint' : 'blank' })}
        />
      </div>

      {hover && !full && <HoverSet set={set} theme={hover.theme} at={hover.at} />}
      {full && <FullSet set={set} start={full} chosen={child.name_card} onUse={pick} onClose={() => setFull(null)} />}
    </div>
  );
}
