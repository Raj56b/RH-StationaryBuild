import { Check, XCircle } from 'lucide-react';
import type { ReactNode } from 'react';
import { dateTime } from '../lib/format';
import { STAGES, STATUS_LABEL, stageIndex, statusTone } from '../lib/status';
import type { OrderStatus, StatusHistoryEntry } from '../lib/types';
import { Badge, cx } from './ui';

interface Props {
  status: OrderStatus;
  history: StatusHistoryEntry[];
  /** Extra content shown under a stage, e.g. the quote card under "Quote Sent". */
  slot?: Partial<Record<OrderStatus, ReactNode>>;
}

export function StatusBadge({ status }: { status: OrderStatus }) {
  return <Badge tone={statusTone(status)}>{STATUS_LABEL[status]}</Badge>;
}

/** Written by the orders_after_insert trigger; the stage hint already says this. */
const AUTO_RECEIVED_NOTE = 'We have your list and will send a quote soon.';

/** Eight-stage vertical progress line with timestamps and customer-visible notes. */
export function StatusTimeline({ status, history, slot }: Props) {
  const cancelled = status === 'cancelled';
  const lastActive = cancelled
    ? Math.max(-1, ...history.filter((h) => h.status !== 'cancelled').map((h) => stageIndex(h.status)))
    : stageIndex(status);

  const latestFor = (id: OrderStatus) => [...history].reverse().find((h) => h.status === id);
  const cancelEntry = latestFor('cancelled');

  return (
    <ol className="relative">
      {STAGES.map((stage, i) => {
        const done = i < lastActive || (i === lastActive && (stage.id === 'delivered' || cancelled));
        const current = !cancelled && i === lastActive && stage.id !== 'delivered';
        const entry = latestFor(stage.id);
        const notes = history.filter((h) => h.status === stage.id && h.note && h.note !== AUTO_RECEIVED_NOTE);
        const isLast = i === STAGES.length - 1 && !cancelled;
        return (
          <li key={stage.id} className="relative flex gap-4 pb-6 last:pb-0">
            {!isLast && (
              <span
                aria-hidden
                className={cx('absolute top-8 left-[15px] h-[calc(100%-1.5rem)] w-0.5', i < lastActive ? 'bg-ink-800' : 'bg-ink-100')}
              />
            )}
            <span
              className={cx(
                'relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-bold',
                done && 'bg-ink-800 text-white',
                current && 'bg-amber-400 text-ink-900 ring-4 ring-amber-100',
                !done && !current && 'bg-white text-ink-300 ring-2 ring-ink-100',
              )}
            >
              {done ? <Check className="size-4" strokeWidth={3} aria-hidden /> : i + 1}
            </span>
            <div className="min-w-0 flex-1 pt-1">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                <p className={cx('font-bold', done || current ? 'text-ink-800' : 'text-ink-300')}>
                  {stage.label}
                  {current && <span className="sr-only"> (current step)</span>}
                </p>
                {entry && (done || current) && <time className="text-sm text-ink-400">{dateTime(entry.created_at)}</time>}
              </div>
              {current && notes.length === 0 && <p className="text-[0.95rem] text-ink-500">{stage.customerHint}</p>}
              {(done || current) &&
                notes.map((n, k) => (
                  <p key={k} className="mt-1 rounded-lg bg-paper px-3 py-2 text-[0.95rem] text-ink-700">
                    {n.note}
                  </p>
                ))}
              {slot?.[stage.id] && (done || current) && <div className="mt-3">{slot[stage.id]}</div>}
            </div>
          </li>
        );
      })}
      {cancelled && (
        <li className="relative flex gap-4">
          <span className="relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full bg-rose-600 text-white">
            <XCircle className="size-4" aria-hidden />
          </span>
          <div className="pt-1">
            <p className="font-bold text-rose-700">Cancelled</p>
            {cancelEntry && <time className="text-sm text-ink-400">{dateTime(cancelEntry.created_at)}</time>}
            {cancelEntry?.note && <p className="mt-1 rounded-lg bg-rose-50 px-3 py-2 text-[0.95rem] text-rose-900">{cancelEntry.note}</p>}
          </div>
        </li>
      )}
    </ol>
  );
}
