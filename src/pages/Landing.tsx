import { Camera, CheckCircle2, ClipboardCheck, Palette, Truck } from 'lucide-react';
import { useState } from 'react';
import { CoverPreview } from '../components/CoverPreview';
import { PublicTracker } from '../components/PublicTracker';
import { ButtonLink, cx } from '../components/ui';
import { siteConfig, type CoverDesignId } from '../config/siteConfig';
import { useAuth } from '../context/AuthContext';

const steps = [
  { icon: Camera, title: 'Snap the book list', body: 'Take a photo of the list the school gave you, or type it in. Add as many children as you like.' },
  { icon: Palette, title: 'Pick a cover style', body: 'Choose one of our designs or the school’s plain paper. See your child’s name on it as you choose.' },
  { icon: ClipboardCheck, title: 'Approve the quote', body: 'We price every item and send you one clear total. Nothing is bought until you say yes.' },
  { icon: Truck, title: 'Delivered ready for school', body: 'Books arrive covered, wrapped in plastic, name-labelled and packed by child.' },
];

const samples: Record<CoverDesignId, { name: string; school: string; grade: string; subject: string; notes?: string }> = {
  classic: { name: 'Sanduni Perera', school: 'Visakha Vidyalaya', grade: '9', subject: 'Science' },
  playful: { name: 'Kavin Fernando', school: 'St. Joseph’s College', grade: '2', subject: 'English' },
  minimal: { name: 'Amaya Silva', school: 'Royal College', grade: '7', subject: 'Mathematics' },
  school: { name: 'Nethmi Jayasuriya', school: 'Ananda College', grade: '5', subject: 'Sinhala', notes: 'Brown paper for all books' },
};

const included = [
  'Every book and item on the list, bought for you',
  'Covered in your chosen paper, corners folded neatly',
  'Printed labels with name, school, grade and subject',
  'Clear protective plastic over every cover',
  'Checked against the list and packed per child',
  'Delivered to your door before school reopens',
];

export default function Landing() {
  const { user } = useAuth();
  const [design, setDesign] = useState<CoverDesignId>('classic');
  const sample = samples[design];

  return (
    <>
      {/* Hero */}
      <section className="ruled relative overflow-hidden bg-white">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 pt-10 pb-14 md:grid-cols-[1.1fr_1fr] md:pt-16 md:pb-20">
          <div>
            <h1 className="text-[2.6rem] leading-[1.02] font-extrabold sm:text-6xl">
              Send us the book list. We’ll send back a school bag’s worth of covered books.
            </h1>
            <p className="mt-5 max-w-xl text-lg text-ink-600">
              We buy every book and item, cover each one, print your child’s name label, wrap it in plastic and deliver it to your door.
              You take one photo.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ButtonLink to="/order/new" size="lg">
                Start your order (takes 2 mins)
              </ButtonLink>
              <ButtonLink to={user ? '/orders' : '/track'} size="lg" variant="secondary">
                {user ? 'My orders' : 'Track an order'}
              </ButtonLink>
            </div>
            <p className="mt-4 text-[0.95rem] text-ink-400">No payment now. You approve the quote first.</p>
          </div>

          {/* The single orchestrated moment: three covered books settle into a stack */}
          <div className="relative mx-auto h-[360px] w-full max-w-[420px] sm:h-[440px]" aria-hidden>
            <div className="book-settle absolute top-6 left-0 w-[52%]" style={{ ['--r-from' as string]: '-14deg', ['--r-to' as string]: '-8deg', animationDelay: '0.05s' }}>
              <CoverPreview design="playful" childName="Kavin" school="St. Joseph’s College" grade="2" subject="English" />
            </div>
            <div className="book-settle absolute top-2 right-0 w-[52%]" style={{ ['--r-from' as string]: '12deg', ['--r-to' as string]: '7deg', animationDelay: '0.2s' }}>
              <CoverPreview design="school" childName="Nethmi" school="Ananda College" grade="5" subject="Sinhala" />
            </div>
            <div className="book-settle absolute top-16 left-1/2 w-[58%] -translate-x-1/2" style={{ ['--r-from' as string]: '4deg', ['--r-to' as string]: '0deg', animationDelay: '0.35s' }}>
              <CoverPreview design="classic" childName="Sanduni Perera" school="Visakha Vidyalaya" grade="9" plastic="heavy_glossy" subject="Science" />
            </div>
          </div>
        </div>
      </section>

      {/* How it works — a real sequence, so numbered */}
      <section className="mx-auto max-w-6xl px-4 py-16" aria-labelledby="how">
        <h2 id="how" className="text-3xl font-extrabold sm:text-4xl">
          Four steps, and only the first one is yours
        </h2>
        <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <li key={s.title} className="relative rounded-2xl bg-white p-5 ring-1 ring-ink-100">
              <div className="flex items-center gap-3">
                <span className="font-display text-4xl font-extrabold text-kraft-300">{i + 1}</span>
                <s.icon className="size-6 text-ink-700" aria-hidden />
              </div>
              <h3 className="mt-3 text-lg font-bold">{s.title}</h3>
              <p className="mt-1 text-[0.98rem] text-ink-500">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Cover showcase */}
      <section className="bg-ink-800 text-white" aria-labelledby="covers">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 md:grid-cols-[1fr_1.1fr]">
          <div className="order-2 mx-auto w-full max-w-[300px] md:order-1">
            <CoverPreview
              design={design}
              childName={sample.name}
              school={sample.school}
              grade={sample.grade}
              subject={sample.subject}
              coverNotes={sample.notes}
              plastic="heavy_glossy"
            />
          </div>
          <div className="order-1 md:order-2">
            <h2 id="covers" className="text-3xl font-extrabold text-white sm:text-4xl">
              Choose how the books look
            </h2>
            <p className="mt-3 max-w-lg text-ink-200">Three designs of our own, or the plain paper your school asks for. Tap one to preview it.</p>
            <div className="mt-6 grid gap-2.5 sm:grid-cols-2" role="radiogroup" aria-label="Cover designs">
              {siteConfig.coverDesigns.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  role="radio"
                  aria-checked={design === d.id}
                  onClick={() => setDesign(d.id)}
                  className={cx(
                    'rounded-xl p-4 text-left transition-colors',
                    design === d.id ? 'bg-white text-ink-800' : 'bg-ink-700/60 text-white ring-1 ring-ink-600 hover:bg-ink-700',
                  )}
                >
                  <span className="block font-bold">{d.name}</span>
                  <span className={cx('block text-sm', design === d.id ? 'text-ink-500' : 'text-ink-200')}>{d.short}</span>
                </button>
              ))}
            </div>
            <p className="mt-4 text-[0.95rem] text-ink-200">{siteConfig.coverDesigns.find((d) => d.id === design)?.description}</p>
          </div>
        </div>
      </section>

      {/* What's included */}
      <section className="mx-auto max-w-6xl px-4 py-16" aria-labelledby="included">
        <div className="grid gap-10 md:grid-cols-[1fr_1.2fr]">
          <div>
            <h2 id="included" className="text-3xl font-extrabold sm:text-4xl">
              What arrives at your door
            </h2>
            <p className="mt-3 max-w-md text-ink-500">
              Already have the books? Choose “Covering only” and we’ll collect, cover, label and return them.
            </p>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2">
            {included.map((item) => (
              <li key={item} className="flex gap-3 rounded-xl bg-white p-4 ring-1 ring-ink-100">
                <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-emerald-600" aria-hidden />
                <span className="text-ink-700">{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Tracker */}
      <section id="track" className="ruled border-y border-ink-100 bg-white" aria-labelledby="track-h">
        <div className="mx-auto max-w-3xl px-4 py-16">
          <h2 id="track-h" className="text-3xl font-extrabold sm:text-4xl">
            Where is my order?
          </h2>
          <p className="mt-2 mb-6 text-ink-500">Enter the order code from your confirmation and the phone number you used. No sign-in needed.</p>
          <PublicTracker />
        </div>
      </section>

      {/* Final CTA */}
      <section className="mx-auto max-w-6xl px-4 pt-16">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-kraft-100 p-8 sm:flex-row sm:items-center sm:p-10">
          <div>
            <h2 className="text-2xl font-extrabold sm:text-3xl">School starts soon. The list is on your fridge.</h2>
            <p className="mt-2 text-ink-600">Take a photo of it now and we’ll handle the rest.</p>
          </div>
          <ButtonLink to="/order/new" size="lg">
            Start your order
          </ButtonLink>
        </div>
      </section>
    </>
  );
}
