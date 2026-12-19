import { Printer, Save } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { NameCard } from '../../components/namecards/NameCard';
import { CARD_CHOICES, PLAIN_CARD } from '../../components/namecards/themes';
import { Alert, Button, Input, Select, Spinner, Textarea, cx } from '../../components/ui';
import { classLine, countCards, expandSubjects, groupSubjects, subjectsFromItems } from '../../lib/labels';
import { fetchOrder, saveNameCards } from '../../lib/orders';
import { friendlyError } from '../../lib/supabase';
import type { OrderChild, OrderWithRelations } from '../../lib/types';

interface Sheet {
  child: OrderChild;
  theme: string;
  /** One per line, one line per card. */
  subjects: string;
  blanks: number;
  saving?: boolean;
  saved?: boolean;
  error?: string;
}

/** Accent of the plain card, matched to the cover. */
const ACCENT: Record<OrderChild['cover_design'], string> = {
  classic: '#1C2554',
  playful: '#FF8FB1',
  minimal: '#3F4FD0',
  school: '#B5875A',
};

const linesOf = (text: string) =>
  text
    .split('\n')
    .map((x) => x.trim())
    .filter(Boolean);

function firstSheet(child: OrderChild): Sheet {
  const wanted = child.label_subjects?.length ? child.label_subjects : subjectsFromItems(child.manual_items ?? []);
  const theme = child.name_card || PLAIN_CARD;
  if (child.label_subject_mode === 'blank') return { child, theme, subjects: '', blanks: countCards(wanted) || 12 };
  return { child, theme, subjects: expandSubjects(wanted).join('\n'), blanks: wanted.length ? 0 : 12 };
}

export default function PrintLabels() {
  const { id = '' } = useParams();
  const [order, setOrder] = useState<OrderWithRelations | null | undefined>(undefined);
  const [sheets, setSheets] = useState<Sheet[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchOrder(id)
      .then((o) => {
        setOrder(o);
        if (o) setSheets(o.order_children.map(firstSheet));
      })
      .catch((e) => {
        setError(friendlyError(e));
        setOrder(null);
      });
  }, [id]);

  if (order === undefined) return <Spinner />;
  if (!order) return <Alert tone="error" className="m-8">{error || 'Order not found.'}</Alert>;

  const update = (i: number, patch: Partial<Sheet>) => setSheets((s) => s.map((x, k) => (k === i ? { ...x, ...patch } : x)));
  const edit = (i: number, patch: Partial<Sheet>) => update(i, { saved: false, error: '', ...patch });
  const labelsFor = (s: Sheet) => [...linesOf(s.subjects), ...Array.from({ length: Math.max(0, s.blanks) }, () => '')];
  const total = sheets.reduce((n, s) => n + labelsFor(s).length, 0);

  async function save(i: number) {
    const s = sheets[i];
    const typed = linesOf(s.subjects);
    update(i, { saving: true, saved: false, error: '' });
    try {
      // With a blank subject line there is nothing typed here, so the parent's own list is kept.
      await saveNameCards(s.child.id, s.theme, typed.length ? groupSubjects(typed) : (s.child.label_subjects ?? []));
      update(i, { saving: false, saved: true });
    } catch (e) {
      update(i, { saving: false, error: friendlyError(e) });
    }
  }

  return (
    <div className="print-sheet mx-auto max-w-5xl px-4 py-8">
      <div className="no-print mb-8">
        <Link to={`/admin/orders/${order.id}`} className="text-sm font-medium text-brand-300 hover:underline">
          Back to {order.order_code}
        </Link>
        <div className="mt-1 flex flex-wrap items-end justify-between gap-4">
          <h1 className="text-3xl font-semibold">Name cards</h1>
          <Button size="lg" icon={<Printer className="size-5" aria-hidden />} onClick={() => window.print()} disabled={!total}>
            Print {total} card{total === 1 ? '' : 's'}
          </Button>
        </div>
        <p className="mt-2 max-w-prose text-ink-200">
          Each card prints at 90 × 40 mm, 12 to an A4 page. In the print window, keep the scale at 100% (“Actual size”). Use sticker paper, or print and cut.
        </p>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {sheets.map((s, i) => (
            <div key={s.child.id} className="card p-5">
              <p className="font-medium text-white">{s.child.child_name}</p>
              <p className="mb-5 text-sm text-ink-300">
                {s.child.label_subject_mode === 'preprint' ? 'Parent asked for printed subjects' : 'Parent asked for a blank subject line'}
              </p>
              <Select label="Design" value={s.theme} onChange={(e) => edit(i, { theme: e.target.value })}>
                {CARD_CHOICES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
              <Textarea
                wrapClassName="mt-6"
                label="Subjects"
                hint="One line per card. For two Sinhala books, write Sinhala on two lines."
                rows={6}
                value={s.subjects}
                onChange={(e) => edit(i, { subjects: e.target.value })}
                placeholder={'Sinhala\nSinhala\nMathematics'}
              />
              <Input
                wrapClassName="mt-6"
                label="Blank cards"
                type="number"
                min={0}
                max={60}
                value={s.blanks}
                onChange={(e) => update(i, { blanks: Math.min(60, Math.max(0, Number(e.target.value) || 0)) })}
              />
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Button variant="secondary" size="sm" loading={s.saving} icon={<Save className="size-4" aria-hidden />} onClick={() => save(i)}>
                  Save design and subjects
                </Button>
                {s.saved && <span className="text-sm font-medium text-emerald-300">Saved to the order</span>}
              </div>
              {s.error && (
                <Alert tone="error" className="mt-4">
                  {s.error}
                </Alert>
              )}
            </div>
          ))}
        </div>
      </div>

      {sheets.map((s, i) => {
        const labels = labelsFor(s);
        if (!labels.length) return null;
        return (
          <section key={s.child.id} className={cx('mb-8 print:mb-0', i > 0 && 'print:break-before-page')}>
            <h2 className="no-print mb-3 text-lg font-bold">{s.child.child_name}</h2>
            <div className="name-cards">
              {labels.map((subject, k) => (
                <div key={k} className="label-card">
                  <NameCard
                    theme={s.theme}
                    i={k}
                    accent={ACCENT[s.child.cover_design]}
                    name={s.child.child_name}
                    className={classLine(s.child.grade, s.child.class_section)}
                    subject={subject}
                    school={s.child.school_name}
                    index={s.child.index_number}
                    svgClass="block w-full"
                  />
                </div>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
