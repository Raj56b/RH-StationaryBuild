import {
  BookOpen,
  Camera,
  Check,
  ClipboardCheck,
  Globe2,
  MessageCircle,
  NotebookPen,
  PackageSearch,
  Palette,
  PenLine,
  Ruler,
  ShieldCheck,
  Sparkles,
  Truck,
  Backpack,
} from 'lucide-react';
import { useEffect, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { BrandMark } from '../components/Brand';
import { CoverPreview } from '../components/CoverPreview';
import { Reveal } from '../components/Motion';
import { WorkflowShowcase } from '../components/WorkflowShowcase';
import { PublicTracker } from '../components/PublicTracker';
import { ButtonLink, cx } from '../components/ui';
import { siteConfig } from '../config/siteConfig';
import { useAuth } from '../context/AuthContext';
import { applyAuroraGlass } from '../components/AuroraGlass';
import { businessWaLink } from '../lib/whatsapp';

const steps = [
  { icon: Camera, title: 'Snap the book list', body: 'Take a photo of the list the school gave you, or type it in. Add as many children as you like.', glow: 'rgb(166 108 245 / 0.4)' },
  { icon: Palette, title: 'Pick a cover style', body: 'Choose one of our designs or the school’s plain paper. See your child’s name on it as you choose.', glow: 'rgb(224 90 156 / 0.32)' },
  { icon: ClipboardCheck, title: 'Approve the quote', body: 'We price every item and send you one clear total. Nothing is bought until you say yes.', glow: 'rgb(82 99 224 / 0.45)' },
  { icon: Truck, title: 'Delivered ready for school', body: 'Books arrive covered, wrapped in plastic, name-labelled and packed by child.', glow: 'rgb(63 213 196 / 0.32)' },
];

const packed = ['Exercise books, single rule', 'Mathematics textbook', 'Atlas', 'Ruler & Geometry Box', 'Color Pencils/Pastels'];

const tiles = [
  { icon: NotebookPen, label: 'Exercise & CR books', tint: 'from-sky-400 to-brand-500' },
  { icon: BookOpen, label: 'Textbooks', tint: 'from-glow-violet to-glow-pink' },
  { icon: PenLine, label: 'Pens & pencils', tint: 'from-emerald-300 to-teal-600' },
  { icon: Ruler, label: 'Geometry box', tint: 'from-amber-300 to-kraft-500' },
  { icon: Globe2, label: 'Atlas & dictionary', tint: 'from-rose-400 to-glow-pink' },
  { icon: Backpack, label: 'Lunch box & bottle', tint: 'from-indigo-400 to-glow-violet' },
];

/* ── Small illustrations ─────────────────────────────────── */

/** A stack of covered books drawn as isometric layers, kraft on top. */
function BookStack({ className = 'size-16' }: { className?: string }) {
  const layers = [3, 2, 1, 0];
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <defs>
        <linearGradient id="stack-top" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#e0c6a6" />
          <stop offset="1" stopColor="#9c6e44" />
        </linearGradient>
        <linearGradient id="stack-body" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#ffffff" />
          <stop offset="1" stopColor="#6c78b3" />
        </linearGradient>
      </defs>
      {layers.map((i) => (
        <path
          key={i}
          d={`M32 ${10 + i * 8} L57 ${22 + i * 8} L32 ${34 + i * 8} L7 ${22 + i * 8} Z`}
          fill={i === 0 ? 'url(#stack-top)' : 'url(#stack-body)'}
          opacity={i === 0 ? 1 : 0.95 - i * 0.18}
          stroke="#05060d"
          strokeWidth="1.2"
        />
      ))}
    </svg>
  );
}

/** Rotating seal: circular text around the brand mark. */
function Seal({ className }: { className?: string }) {
  return (
    <div className={cx('size-28 sm:size-36', className)} aria-hidden>
      <div className="relative size-full">
      <div className="absolute inset-7 rounded-full bg-glow-pink/40 blur-2xl" />
      <svg viewBox="0 0 120 120" className="spin-slow absolute inset-0">
        <defs>
          <path id="seal-path" d="M60 60 m-47 0 a47 47 0 1 1 94 0 a47 47 0 1 1 -94 0" />
        </defs>
        <text fill="#cdd2e4" fontSize="9" fontWeight="500" fontFamily="Poppins, sans-serif">
          <textPath href="#seal-path" textLength="292" lengthAdjust="spacing">
            READY FOR SCHOOL • READY FOR SCHOOL •
          </textPath>
        </text>
      </svg>
      <BrandMark className="absolute inset-0 m-auto size-12 drop-shadow-[0_0_16px_rgb(224_90_156/0.8)] sm:size-14" />
      </div>
    </div>
  );
}

function LabelMock({ name, line, subject, accent, className }: { name: string; line: string; subject: string; accent: string; className?: string }) {
  return (
    <div className={cx('flex h-[5.5rem] w-60 overflow-hidden rounded-xl bg-white shadow-[0_20px_40px_-12px_rgb(0_0_0/0.6)]', className)}>
      <div className="w-2 shrink-0" style={{ background: accent }} />
      <div className="flex min-w-0 flex-1 flex-col justify-between px-4 py-2.5">
        <div>
          <p className="truncate font-display text-[0.95rem] leading-tight font-semibold text-ink-800">{name}</p>
          <p className="truncate text-xs text-ink-500">{line}</p>
        </div>
        <div className="flex items-end gap-2 border-t border-ink-100 pt-1.5">
          <span className="text-[10px] text-ink-400">Subject</span>
          <span className="truncate text-sm font-semibold text-ink-800">{subject}</span>
        </div>
      </div>
    </div>
  );
}

/* ── Page ────────────────────────────────────────────────── */

export default function Landing() {
  const { user } = useAuth();
  // Glass cards: aurora glass (src/components/AuroraGlass.tsx, also kept in Raj56b/web-animations).
  useEffect(() => {
    const stop = applyAuroraGlass('main .glass:not(.wf)');
    // The hero showcase: glass and rim light only (owner: no aurora there); interactive, so no hover lift or rim flow.
    const stopHero = applyAuroraGlass('main .glass.wf', { aurora: false, flow: false, lift: false });
    return () => {
      stop();
      stopHero();
    };
  }, []);

  return (
    <>
      {/* Hero (the neon beam above it and the dune field behind it are in Layout): the animated workflow showcase */}
      <section className="stage -mt-px">
        <div className="hero-fit mx-auto grid max-w-6xl items-center gap-12 px-4 pt-14 pb-20 md:grid-cols-2 md:gap-10">
          <div className="hero-scrim">
            <Reveal as="p" className="text-grad text-lg font-medium">
              School books, sorted · {siteConfig.serviceArea}
            </Reveal>
            <Reveal delay={80}>
              <h1 className="mt-4 text-[2.55rem] leading-[1.08] font-medium sm:text-[3.4rem] md:text-[min(2.9rem,7.2svh)] lg:text-[min(3.5rem,7.8svh)]">
                Send the book list.
                <br />
                Get back a ready school bag.
              </h1>
            </Reveal>
            <Reveal as="p" delay={160} className="mt-6 max-w-xl text-[1.05rem] text-ink-200">
              We buy every book and item, cover each one, print your child’s name label, wrap it in plastic and deliver it to your door. You take one
              photo.
            </Reveal>
            <Reveal delay={240} className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
              <ButtonLink to="/order/new" size="lg" className="btn-live">
                <Sparkles className="size-5" aria-hidden /> Start your order
              </ButtonLink>
              <Link
                to={user ? '/orders' : '/track'}
                className="btn-fx inline-flex h-14 items-center justify-center gap-2.5 rounded-2xl px-6 font-medium text-white hover:bg-white/5"
              >
                <PackageSearch className="size-5" aria-hidden /> {user ? 'My orders' : 'Track an order'}
              </Link>
            </Reveal>
            <Reveal as="p" delay={320} className="mt-5 text-sm text-ink-300">
              Takes about 2 minutes. No payment now: you approve the quote first.
            </Reveal>
          </div>

          <Reveal delay={200} className="wf-fit relative">
            <WorkflowShowcase />
          </Reveal>
        </div>
      </section>

      {/* Steps: one huge gradient numeral, then four cards */}
      <section className="mx-auto max-w-6xl px-4 py-20 text-center sm:py-28" aria-labelledby="how">
        <Reveal>
          <h2 id="how" className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 font-medium">
            <span className="text-grad-warm font-display text-[7rem] leading-[0.9] font-semibold tracking-tighter sm:text-[10rem]">1</span>
            <span className="text-[2.4rem] leading-tight sm:text-6xl">
              photo is all
              <br className="sm:hidden" /> we need
            </span>
          </h2>
        </Reveal>
        <Reveal as="p" delay={100} className="mx-auto mt-6 max-w-xl text-ink-200">
          Four steps from book list to school bag, and only the first one is yours.
        </Reveal>
        <ol className="mt-14 grid gap-4 text-left sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <Reveal as="li" key={s.title} delay={i * 90} className="card glass card-glow card-spot p-6" style={{ ['--glow' as string]: s.glow } as CSSProperties}>
              <div className="relative z-[1]">
                <div className="flex items-start justify-between">
                  <span className="flex size-12 items-center justify-center rounded-2xl bg-white/8 shadow-[inset_0_1px_0_rgb(255_255_255/0.22),0_8px_18px_-10px_rgb(0_0_0/0.7)] ring-1 ring-white/10">
                    <s.icon className="size-6 text-white" aria-hidden />
                  </span>
                  <span className="bg-gradient-to-b from-white/30 to-white/[0.03] bg-clip-text font-display text-5xl leading-none font-semibold text-transparent">0{i + 1}</span>
                </div>
                <h3 className="mt-7 text-lg font-medium">{s.title}</h3>
                <p className="mt-2 text-[0.95rem] text-ink-300">{s.body}</p>
                {i === 0 && (
                  <span className="mt-5 inline-flex rounded-full bg-gradient-to-r from-glow-violet/25 to-glow-teal/25 px-3 py-1 text-xs font-medium text-white ring-1 ring-white/12">
                    Your part
                  </span>
                )}
              </div>
            </Reveal>
          ))}
        </ol>
      </section>

      {/* Big words: outlined and gradient, with the rotating seal */}
      <section className="relative overflow-hidden py-10 sm:py-16" aria-label="What we do with every book">
        <div className="relative mx-auto max-w-6xl px-4 font-display text-[16.5vw] leading-[1] font-medium tracking-tight sm:text-[8.5rem]">
          <Seal className="absolute -top-16 right-3 scale-90 sm:top-6 sm:right-10 sm:scale-100" />
          <Reveal as="p" className="text-outline">
            Bought
          </Reveal>
          <Reveal as="p" delay={120} className="text-grad-warm pl-[8%] sm:pl-[22%]">
            Covered
          </Reveal>
          <Reveal delay={240} className="flex items-center gap-6">
            <svg viewBox="0 0 300 40" className="wipe-x hidden h-10 w-[18rem] shrink-0 sm:block" fill="none" aria-hidden>
              <path d="M2 20 L292 20" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
              <path d="M272 4 C278 12 284 16 296 20 C284 24 278 28 272 36" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <span className="text-outline-warm">Labelled</span>
          </Reveal>
          <Reveal as="p" delay={360} className="text-grad text-right">
            Delivered
          </Reveal>
        </div>
      </section>

      {/* Bento: what arrives at the door */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:py-24" aria-labelledby="included">
        <div className="grid items-end gap-6 md:grid-cols-2">
          <Reveal className="flex items-center gap-5">
            <BookStack className="size-16 shrink-0 sm:size-20" />
            <h2 id="included" className="text-3xl font-medium sm:text-[2.6rem]">
              Everything on the list,{' '}
              <span className="underline-grad">
                <span className="text-grad">ready for day one</span>
              </span>
            </h2>
          </Reveal>
          <Reveal as="p" delay={100} className="max-w-md text-ink-200 md:justify-self-end">
            Already have the books? Choose “Covering only” and we’ll collect, cover, label and return them.
          </Reveal>
        </div>

        <div className="mt-12 grid gap-4 md:grid-cols-6">
          <Reveal className="card glass card-glow card-spot flex flex-col p-6 md:col-span-3" style={{ ['--glow-x' as string]: '-15%', ['--glow-y' as string]: '45%' }}>
            <div className="relative z-[1] flex h-56 items-center justify-center gap-0 sm:h-64">
              <div className="w-32 -rotate-8 sm:w-40">
                <CoverPreview design="playful" childName="Kavin" school="St. Joseph’s College" grade="2" subject="English" />
              </div>
              <div className="-ml-6 w-32 rotate-6 sm:w-40">
                <CoverPreview design="minimal" childName="Amaya Silva" school="Royal College" grade="7" subject="Mathematics" />
              </div>
            </div>
            <h3 className="relative z-[1] mt-6 text-xl font-medium">Covered in the paper you choose</h3>
            <p className="relative z-[1] mt-1.5 text-ink-300">Our designs or the school’s plain brown, corners folded neatly on every book.</p>
          </Reveal>

          <Reveal
            delay={80}
            className="card glass card-glow card-spot flex flex-col p-6 md:col-span-3"
            style={{ ['--glow' as string]: 'rgb(63 213 196 / 0.3)', ['--glow-x' as string]: '50%', ['--glow-y' as string]: '-30%' }}
          >
            <div className="relative z-[1] flex h-56 flex-col items-center justify-center sm:h-64">
              <LabelMock name="Nethmi Jayasuriya" line="Ananda College · Grade 5" subject="Sinhala" accent="#B5875A" className="-rotate-3" />
              <LabelMock name="Sanduni Perera" line="Visakha Vidyalaya · Grade 9" subject="Science" accent="#1C2554" className="relative z-[1] -mt-4 ml-16 rotate-2" />
            </div>
            <h3 className="relative z-[1] mt-6 text-xl font-medium">A name label on every book</h3>
            <p className="relative z-[1] mt-1.5 text-ink-300">Printed with name, school, grade and subject. No more lost books.</p>
          </Reveal>

          <Reveal className="card glass card-spot flex flex-col p-6 md:col-span-2">
            <div className="relative z-[1] flex h-48 items-center justify-center">
              <div className="sheen relative w-28 overflow-hidden" style={{ clipPath: 'inset(4.5% 8% 5% 8.7% round 6px)' }}>
                <CoverPreview design="classic" childName="Sanduni Perera" school="Visakha Vidyalaya" grade="9" subject="Science" plastic="heavy_glossy" />
              </div>
            </div>
            <h3 className="relative z-[1] mt-5 text-lg font-medium">Clear plastic over every cover</h3>
            <p className="relative z-[1] mt-1.5 text-[0.95rem] text-ink-300">Standard clear, or heavy-duty glossy or matte that lasts the year.</p>
          </Reveal>

          <Reveal delay={80} className="card glass card-spot flex flex-col p-6 md:col-span-2">
            <ul className="relative z-[1] flex h-48 flex-col justify-center gap-2.5">
              {packed.map((item, i) => (
                <li key={item} className="flex items-center gap-3 rounded-lg bg-white/4 px-3 py-1.5 text-sm text-ink-100 ring-1 ring-white/6">
                  <span className="tick flex size-5 shrink-0 items-center justify-center rounded-full bg-emerald-400 text-night-950" style={{ ['--d' as string]: `${300 + i * 140}ms` }}>
                    <Check className="size-3.5" strokeWidth={3} aria-hidden />
                  </span>
                  <span className="truncate">{item}</span>
                </li>
              ))}
            </ul>
            <h3 className="relative z-[1] mt-5 text-lg font-medium">Checked and packed per child</h3>
            <p className="relative z-[1] mt-1.5 text-[0.95rem] text-ink-300">We tick every item against the list before it leaves.</p>
          </Reveal>

          <Reveal delay={160} className="card glass card-spot flex flex-col p-6 md:col-span-2">
            <div className="relative z-[1] flex h-48 flex-col items-center justify-center gap-3">
              <div className="w-full max-w-[15rem] rounded-xl bg-white p-3 shadow-[0_20px_40px_-12px_rgb(0_0_0/0.6)]">
                <svg viewBox="0 0 160 56" className="wipe-x h-14 w-full" style={{ ['--d' as string]: '300ms' }} fill="none" aria-hidden>
                  <path
                    d="M8 38C14 18 22 8 26 14S20 44 30 40 40 18 46 24 44 40 54 36 64 20 70 26 68 40 78 36C86 32 90 22 96 24S94 38 104 36 118 26 124 28C130 30 128 38 136 36S148 30 152 28"
                    stroke="#1c2554"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path d="M8 48H152" stroke="#b9c0e0" strokeWidth="1" strokeDasharray="3 3" />
                </svg>
              </div>
              <p className="text-xs text-ink-300">or read out your 4-digit delivery code</p>
            </div>
            <h3 className="relative z-[1] mt-5 text-lg font-medium">Signed for at your door</h3>
            <p className="relative z-[1] mt-1.5 text-[0.95rem] text-ink-300">You confirm the delivery on your own phone, before school reopens.</p>
          </Reveal>

          <Reveal
            className="card glass card-glow card-spot grid grid-cols-1 items-center gap-8 p-6 sm:p-8 md:col-span-6 md:grid-cols-[1fr_1.1fr]"
            style={{ ['--glow' as string]: 'rgb(82 99 224 / 0.35)', ['--glow-x' as string]: '60%', ['--glow-y' as string]: '-40%' }}
          >
            <div className="relative z-[1]">
              <h3 className="text-2xl font-medium sm:text-4xl">
                One clear quote.
                <br />
                <span className="text-grad">Nothing bought until you say yes.</span>
              </h3>
              <ul className="mt-6 space-y-2.5 text-ink-200">
                {['Every book and item on the list, priced', 'Pay by bank transfer or cash on delivery', 'Questions? Reply on WhatsApp before you approve'].map((t) => (
                  <li key={t} className="flex gap-3">
                    <ShieldCheck className="mt-0.5 size-5 shrink-0 text-emerald-400" aria-hidden />
                    {t}
                  </li>
                ))}
              </ul>
            </div>
            <div className="relative z-[1] rounded-2xl bg-night-950/50 p-5 shadow-[inset_0_1px_0_rgb(255_255_255/0.1)] ring-1 ring-white/8">
              <div className="flex items-center justify-between">
                <p className="font-medium text-white">Your quote is ready</p>
                <span className="rounded-full bg-amber-400/15 px-2.5 py-0.5 text-xs font-medium text-amber-200">Waiting for you</span>
              </div>
              <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/8">
                <div className="h-full w-2/5 rounded-full bg-gradient-to-r from-brand-400 to-glow-teal" />
              </div>
              <ul className="mt-4 divide-y divide-white/6 text-sm">
                {['Exercise book, single rule, 120 pages', 'Science textbook', 'Covering, labels & plastic', 'Delivery'].map((t) => (
                  <li key={t} className="flex items-center justify-between gap-4 py-2.5">
                    <span className="truncate text-ink-100">{t}</span>
                    <span className="shrink-0 text-xs text-ink-300">priced</span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex gap-2" aria-hidden>
                <span className="btn-glow inline-flex h-10 flex-1 items-center justify-center rounded-xl text-sm font-medium">Approve quote</span>
                <span className="btn-quiet inline-flex h-10 items-center justify-center rounded-xl px-4 text-sm font-medium">Ask</span>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Tracker: violet wash on the left, the live tracker in a window on the right */}
      <section id="track" className="relative overflow-hidden" aria-labelledby="track-h">
        <div
          aria-hidden
          className="absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom,transparent,#000_25%,#000_75%,transparent)] bg-[radial-gradient(ellipse_60%_70%_at_0%_70%,rgb(120_80_220/0.38),transparent_70%),radial-gradient(ellipse_50%_50%_at_30%_10%,rgb(40_120_160/0.3),transparent_70%)]"
        />
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-20 sm:py-28 md:grid-cols-[0.9fr_1.1fr]">
          <div>
            <Reveal>
              <p className="text-grad text-4xl font-medium sm:text-5xl">Track</p>
              <h2 id="track-h" className="mt-1 text-4xl font-medium text-ink-100 sm:text-5xl">
                Where is my order?
              </h2>
            </Reveal>
            <ul className="mt-8 space-y-4">
              {['No sign-in needed', 'Use the order code and the phone number you gave us', 'See every stage, from quote to your door'].map((t, i) => (
                <Reveal as="li" key={t} delay={i * 80} className="flex items-start gap-4 text-lg text-ink-100">
                  <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-night-950/70 ring-1 ring-white/10">
                    <Check className="size-4 text-glow-violet" strokeWidth={3} aria-hidden />
                  </span>
                  {t}
                </Reveal>
              ))}
            </ul>
            <Reveal delay={260} className="mt-8 flex gap-3 rounded-2xl bg-white/6 p-5 ring-1 ring-white/10 backdrop-blur">
              <ShieldCheck className="mt-0.5 size-6 shrink-0 text-emerald-400" aria-hidden />
              <p className="text-ink-100">
                <strong className="text-white">Lost the code?</strong> Message us on{' '}
                <a href={businessWaLink()} target="_blank" rel="noopener noreferrer" className="font-medium text-white underline decoration-glow-teal underline-offset-4">
                  WhatsApp
                </a>{' '}
                and we’ll find your order.
              </p>
            </Reveal>
          </div>
          <Reveal delay={120} className="relative">
            <svg viewBox="0 0 120 220" className="wipe-y absolute top-1/2 -left-24 hidden h-56 -translate-y-1/2 lg:block" fill="none" aria-hidden>
              <path d="M100 20C30 40 10 110 50 150S110 200 20 210" stroke="rgb(255 255 255 / 0.5)" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <div className="card rounded-[1.75rem] p-2.5 sm:p-3">
              <div className="rounded-[1.35rem] bg-night-900/90 p-5 ring-1 ring-white/6 sm:p-7">
                <div className="mb-6 flex items-center gap-3">
                  <BrandMark className="size-9" />
                  <div>
                    <p className="font-medium text-white">Order tracker</p>
                    <p className="text-sm text-ink-300">Status only. No names or prices are shown.</p>
                  </div>
                </div>
                <PublicTracker />
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Final call: glowing-edge card with the things we buy */}
      <section className="mx-auto max-w-6xl px-4 pt-6">
        <Reveal className="card glass card-edge card-spot rounded-[2rem] p-2">
          <div className="dots relative z-[1] grid items-center gap-10 rounded-[1.6rem] bg-night-950/35 p-7 shadow-[inset_0_1px_0_rgb(255_255_255/0.06),inset_0_0_0_1px_rgb(255_255_255/0.05)] sm:p-12 md:grid-cols-[1.1fr_1fr]">
            <div>
              <h2 className="text-3xl font-medium sm:text-5xl">
                School starts soon. <span className="text-grad">The list is on your fridge.</span>
              </h2>
              <p className="mt-4 text-ink-200">Take a photo of it now and we’ll handle the rest.</p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <ButtonLink to="/order/new" size="lg">
                  <Camera className="size-5" aria-hidden /> Start your order
                </ButtonLink>
                <a
                  href={businessWaLink()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-fx inline-flex h-14 items-center justify-center gap-2.5 rounded-2xl px-6 font-medium text-white hover:bg-white/5"
                >
                  <MessageCircle className="size-5" aria-hidden /> Ask on WhatsApp
                </a>
              </div>
            </div>
            <div>
              <p className="mb-4 text-sm font-medium tracking-wide text-ink-300 uppercase">We buy it all</p>
              <ul className="grid grid-cols-2 gap-x-4 gap-y-5">
                {tiles.map((t, i) => (
                  <Reveal as="li" key={t.label} delay={i * 60} className="flex items-center gap-3">
                    <span className={cx('flex size-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-lg', t.tint)}>
                      <t.icon className="size-6" aria-hidden />
                    </span>
                    <span className="text-sm leading-tight font-medium text-white">{t.label}</span>
                  </Reveal>
                ))}
              </ul>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
