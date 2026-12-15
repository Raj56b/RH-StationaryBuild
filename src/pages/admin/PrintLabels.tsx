import { Printer } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Alert, Button, Input, Spinner, Textarea, cx } from '../../components/ui';
import { fetchOrder } from '../../lib/orders';
import { friendlyError } from '../../lib/supabase';
import type { OrderChild, OrderWithRelations } from '../../lib/types';

interface Sheet {
  child: OrderChild;
  subjects: string;
  blanks: number;
}

const ACCENT: Record<OrderChild['cover_design'], string> = {
  classic: '#1C2554',
  playful: '#FF8FB1',
  minimal: '#3F4FD0',
  school: '#B5875A',
};

function Label({ child, subject }: { child: OrderChild; subject: string }) {
  const accent = ACCENT[child.cover_design];
  return (
    <div className="label-card flex h-[48mm] overflow-hidden rounded-[3mm] border border-ink-200 bg-white">
      <div className="w-[3mm] shrink-0" style={{ background: accent }} />
      <div className="flex min-w-0 flex-1 flex-col justify-between px-[4mm] py-[3mm]">
        <div>
          <p className="truncate font-display text-[15pt] leading-tight font-bold text-ink-800">{child.child_name}</p>
          <p className="truncate text-[9.5pt] text-ink-600">{child.school_name}</p>
          <p className="text-[9.5pt] text-ink-600">
            Grade {child.grade}
            {child.class_section && ` ${child.class_section}`}
            {child.index_number && `  |  Index ${child.index_number}`}
          </p>
        </div>
        <div className="flex items-end gap-[2mm] border-t border-ink-100 pt-[2mm]">
          <span className="text-[8.5pt] text-ink-400">Subject</span>
          {subject ? (
            <span className="truncate text-[11pt] font-bold text-ink-800">{subject}</span>
          ) : (
            <span className="mb-[1mm] flex-1 border-b border-dashed border-ink-300" />
          )}
        </div>
      </div>
    </div>
  );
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
        if (o)
          setSheets(
            o.order_children.map((c) => {
              const subjects = c.label_subject_mode === 'preprint' ? (c.manual_items ?? []).map((m) => m.name).join('\n') : '';
              return { child: c, subjects, blanks: subjects ? 0 : 12 };
            }),
          );
      })
      .catch((e) => {
        setError(friendlyError(e));
        setOrder(null);
      });
  }, [id]);

  if (order === undefined) return <Spinner />;
  if (!order) return <Alert tone="error" className="m-8">{error || 'Order not found.'}</Alert>;

  const update = (i: number, patch: Partial<Sheet>) => setSheets((s) => s.map((x, k) => (k === i ? { ...x, ...patch } : x)));
  const labelsFor = (s: Sheet) => [
    ...s.subjects
      .split('\n')
      .map((x) => x.trim())
      .filter(Boolean),
    ...Array.from({ length: Math.max(0, s.blanks) }, () => ''),
  ];
  const total = sheets.reduce((n, s) => n + labelsFor(s).length, 0);

  return (
    <div className="print-sheet mx-auto max-w-5xl px-4 py-8">
      <div className="no-print mb-8">
        <Link to={`/admin/orders/${order.id}`} className="text-sm font-bold text-brand-600 hover:underline">
          Back to {order.order_code}
        </Link>
        <div className="mt-1 flex flex-wrap items-end justify-between gap-4">
          <h1 className="text-3xl font-extrabold">Book labels</h1>
          <Button size="lg" icon={<Printer className="size-5" aria-hidden />} onClick={() => window.print()} disabled={!total}>
            Print {total} label{total === 1 ? '' : 's'}
          </Button>
        </div>
        <p className="mt-2 max-w-prose text-ink-500">
          One subject per line. Add blank labels for books the child will write on. Prints on A4, two labels across. Use sticker paper or print and cut.
        </p>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {sheets.map((s, i) => (
            <div key={s.child.id} className="rounded-2xl bg-white p-4 ring-1 ring-ink-100">
              <p className="font-bold text-ink-800">{s.child.child_name}</p>
              <p className="mb-3 text-sm text-ink-400">
                {s.child.label_subject_mode === 'preprint' ? 'Parent asked for printed subjects' : 'Parent asked for a blank subject line'}
              </p>
              <Textarea label="Subjects" rows={5} value={s.subjects} onChange={(e) => update(i, { subjects: e.target.value })} placeholder={'Mathematics\nScience\nEnglish'} />
              <Input
                wrapClassName="mt-3"
                label="Blank labels"
                type="number"
                min={0}
                max={60}
                value={s.blanks}
                onChange={(e) => update(i, { blanks: Math.min(60, Math.max(0, Number(e.target.value) || 0)) })}
              />
            </div>
          ))}
        </div>
      </div>

      {sheets.map((s, i) => {
        const labels = labelsFor(s);
        if (!labels.length) return null;
        return (
          <section key={s.child.id} className={cx('mb-8', i > 0 && 'print:break-before-page')}>
            <h2 className="no-print mb-3 text-lg font-bold">{s.child.child_name}</h2>
            <div className="grid grid-cols-2 gap-[4mm]">
              {labels.map((subject, k) => (
                <Label key={k} child={s.child} subject={subject} />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
