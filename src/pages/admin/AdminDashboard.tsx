import { CheckCircle2, ClipboardList, Hourglass, Search, Truck } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { StatusBadge } from '../../components/StatusTimeline';
import { Alert, Badge, PageHeader, Select, Spinner, cx } from '../../components/ui';
import { joinNames, money, shortDate } from '../../lib/format';
import { STAGES } from '../../lib/status';
import { friendlyError, supabase } from '../../lib/supabase';
import type { Order, OrderChild, OrderStatus } from '../../lib/types';

type Row = Order & { order_children: Pick<OrderChild, 'child_name' | 'sort_order'>[] };
type Bucket = 'all' | 'pending' | 'progress' | 'delivery' | 'done';

const BUCKETS: Record<Exclude<Bucket, 'all'>, OrderStatus[]> = {
  pending: ['order_received'],
  progress: ['quote_sent', 'order_confirmed', 'purchasing', 'covering', 'packed'],
  delivery: ['out_for_delivery'],
  done: ['delivered'],
};

const PAY_LABEL = { unpaid: ['slate', 'Unpaid'], slip_uploaded: ['amber', 'Slip to check'], paid: ['emerald', 'Paid'] } as const;

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState('');
  const [q, setQ] = useState('');
  const [status, setStatus] = useState<OrderStatus | ''>('');
  const [bucket, setBucket] = useState<Bucket>('all');

  useEffect(() => {
    supabase
      .from('orders')
      .select('*, order_children(child_name, sort_order)')
      .order('created_at', { ascending: false })
      .limit(1000)
      .then(({ data, error: err }) => {
        if (err) setError(friendlyError(err));
        setRows((data as Row[]) ?? []);
      });
  }, []);

  const filtered = useMemo(() => {
    if (!rows) return [];
    const term = q.trim().toLowerCase();
    const digits = term.replace(/\D/g, '');
    return rows.filter((r) => {
      if (status && r.status !== status) return false;
      if (bucket !== 'all' && !BUCKETS[bucket].includes(r.status)) return false;
      if (!term) return true;
      const d = r.delivery_details;
      const hay = [r.order_code, d.full_name, d.email, ...r.order_children.map((c) => c.child_name)].join(' ').toLowerCase();
      const phones = `${d.phone_primary ?? ''} ${d.phone_secondary ?? ''}`.replace(/\D/g, '');
      return hay.includes(term) || (digits.length >= 3 && phones.includes(digits.replace(/^0/, '')));
    });
  }, [rows, q, status, bucket]);

  if (!rows) return <Spinner label="Loading orders…" />;

  const count = (b: Exclude<Bucket, 'all'>) => rows.filter((r) => BUCKETS[b].includes(r.status)).length;
  const cards = [
    { key: 'pending' as const, label: 'Pending quote', icon: Hourglass, tone: 'text-amber-600' },
    { key: 'progress' as const, label: 'In progress', icon: ClipboardList, tone: 'text-brand-600' },
    { key: 'delivery' as const, label: 'Out for delivery', icon: Truck, tone: 'text-sky-600' },
    { key: 'done' as const, label: 'Completed', icon: CheckCircle2, tone: 'text-emerald-600' },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <PageHeader title="Orders" subtitle="Everything customers have sent in, newest first." />
      {error && <Alert tone="error" className="mb-4">{error}</Alert>}

      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map((c) => (
          <button
            key={c.key}
            type="button"
            aria-pressed={bucket === c.key}
            onClick={() => setBucket(bucket === c.key ? 'all' : c.key)}
            className={cx('rounded-2xl bg-white p-4 text-left ring-1 transition-colors', bucket === c.key ? 'ring-2 ring-ink-800' : 'ring-ink-100 hover:ring-ink-200')}
          >
            <c.icon className={cx('size-5', c.tone)} aria-hidden />
            <p className="mt-2 font-display text-3xl font-extrabold text-ink-800 tabular-nums">{count(c.key)}</p>
            <p className="text-[0.95rem] text-ink-500">{c.label}</p>
          </button>
        ))}
      </div>

      <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_16rem]">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-300" aria-hidden />
          <input
            type="search"
            aria-label="Search orders"
            placeholder="Search order code, name, child or phone"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="block h-12 w-full rounded-xl bg-white pr-3 pl-10 ring-1 ring-ink-200 focus:ring-2 focus:ring-brand-500 focus:outline-none"
          />
        </div>
        <Select label={<span className="sr-only">Filter by status</span>} value={status} onChange={(e) => setStatus(e.target.value as OrderStatus | '')} className="h-12">
          <option value="">All statuses</option>
          {STAGES.map((s) => (
            <option key={s.id} value={s.id}>
              {s.label}
            </option>
          ))}
          <option value="cancelled">Cancelled</option>
        </Select>
      </div>

      <p className="mb-3 text-sm text-ink-400">
        Showing {filtered.length} of {rows.length}
      </p>

      {/* Table on wide screens */}
      <div className="hidden overflow-hidden rounded-2xl bg-white ring-1 ring-ink-100 md:block">
        <table className="w-full text-left text-[0.95rem]">
          <thead className="bg-paper text-sm text-ink-500">
            <tr>
              <th className="px-4 py-3 font-bold">Order</th>
              <th className="px-4 py-3 font-bold">Customer</th>
              <th className="px-4 py-3 font-bold">Children</th>
              <th className="px-4 py-3 font-bold">Needed by</th>
              <th className="px-4 py-3 text-right font-bold">Quote</th>
              <th className="px-4 py-3 font-bold">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink-100">
            {filtered.map((r) => {
              const [tone, label] = PAY_LABEL[r.payment_status];
              return (
                <tr key={r.id} className="cursor-pointer hover:bg-paper/60" onClick={() => navigate(`/admin/orders/${r.id}`)}>
                  <td className="px-4 py-3">
                    <Link to={`/admin/orders/${r.id}`} className="font-bold text-ink-800 hover:underline" onClick={(e) => e.stopPropagation()}>
                      {r.order_code}
                    </Link>
                    <p className="text-sm text-ink-400">{shortDate(r.created_at)}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-ink-800">{r.delivery_details.full_name}</p>
                    <p className="text-sm text-ink-400">{r.delivery_details.phone_primary}</p>
                  </td>
                  <td className="max-w-[14rem] truncate px-4 py-3 text-ink-600">{joinNames(r.order_children.map((c) => c.child_name))}</td>
                  <td className="px-4 py-3 text-ink-600">{shortDate(r.needed_by_date)}</td>
                  <td className="px-4 py-3 text-right">
                    <p className="tabular-nums">{r.quote_total !== null ? money(r.quote_total) : '—'}</p>
                    {r.payment_method === 'bank_transfer' && <Badge tone={tone}>{label}</Badge>}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={r.status} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Cards on phones */}
      <ul className="space-y-3 md:hidden">
        {filtered.map((r) => (
          <li key={r.id}>
            <Link to={`/admin/orders/${r.id}`} className="block rounded-2xl bg-white p-4 ring-1 ring-ink-100">
              <div className="flex items-center justify-between gap-3">
                <span className="font-bold text-ink-800">{r.order_code}</span>
                <StatusBadge status={r.status} />
              </div>
              <p className="mt-1 text-ink-700">
                {r.delivery_details.full_name}, {r.delivery_details.phone_primary}
              </p>
              <p className="truncate text-sm text-ink-400">{joinNames(r.order_children.map((c) => c.child_name))}</p>
              <p className="mt-1 text-sm text-ink-500">
                {shortDate(r.created_at)}
                {r.quote_total !== null && `, ${money(r.quote_total)}`}
              </p>
            </Link>
          </li>
        ))}
      </ul>

      {filtered.length === 0 && <p className="py-10 text-center text-ink-400">No orders match.</p>}
    </div>
  );
}
