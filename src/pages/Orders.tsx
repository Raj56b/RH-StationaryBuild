import { ChevronRight, PackageOpen, RotateCcw } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { StatusBadge } from '../components/StatusTimeline';
import { Alert, Badge, ButtonLink, EmptyState, PageHeader, Spinner, cx } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { joinNames, money, shortDate } from '../lib/format';
import { isActive } from '../lib/status';
import { friendlyError, supabase } from '../lib/supabase';
import type { Order, OrderChild } from '../lib/types';

type Row = Order & { order_children: Pick<OrderChild, 'child_name' | 'sort_order'>[] };

export default function Orders() {
  const { user } = useAuth();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState('');
  const [tab, setTab] = useState<'active' | 'completed'>('active');

  useEffect(() => {
    if (!user) return;
    supabase
      .from('orders')
      .select('*, order_children(child_name, sort_order)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .then(({ data, error: err }) => {
        if (err) setError(friendlyError(err));
        setRows((data as Row[]) ?? []);
      });
  }, [user]);

  if (!rows) return <Spinner label="Loading your orders…" />;

  const active = rows.filter((r) => isActive(r.status));
  const completed = rows.filter((r) => !isActive(r.status));
  const list = tab === 'active' ? active : completed;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <PageHeader
        title="My orders"
        actions={
          <ButtonLink to="/order/new" size="md">
            New order
          </ButtonLink>
        }
      />
      {error && <Alert tone="error" className="mb-4">{error}</Alert>}

      <div className="mb-5 inline-flex rounded-xl bg-night-850 p-1 ring-1 ring-white/8" role="tablist">
        {(
          [
            ['active', `Active (${active.length})`],
            ['completed', `Completed (${completed.length})`],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            role="tab"
            aria-selected={tab === key}
            type="button"
            onClick={() => setTab(key)}
            className={cx('rounded-lg px-4 py-2 font-medium transition-colors', tab === key ? 'bg-brand-500 text-white' : 'text-ink-200 hover:bg-white/5')}
          >
            {label}
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <EmptyState
          icon={<PackageOpen className="size-10" />}
          title={tab === 'active' ? 'No orders in progress' : 'No completed orders yet'}
          action={
            tab === 'active' && (
              <ButtonLink to="/order/new" size="md">
                Start an order
              </ButtonLink>
            )
          }
        >
          {tab === 'active' ? 'Snap your child’s book list and we’ll take it from there.' : 'Delivered and cancelled orders show up here.'}
        </EmptyState>
      ) : (
        <ul className="space-y-3">
          {list.map((o) => {
            const names = joinNames([...o.order_children].sort((a, b) => a.sort_order - b.sort_order).map((c) => c.child_name));
            return (
              <li key={o.id} className="rounded-2xl bg-night-850 ring-1 ring-white/8">
                <Link to={`/orders/${o.id}`} className="flex items-center gap-4 p-4 sm:p-5">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="font-display text-lg font-medium text-white">{o.order_code}</span>
                      <StatusBadge status={o.status} />
                    </div>
                    <p className="mt-1 truncate text-ink-200">{names || 'No children listed'}</p>
                    <p className="mt-0.5 text-sm text-ink-300">Placed {shortDate(o.created_at)}</p>
                  </div>
                  <div className="text-right">
                    {o.quote_total !== null ? <p className="font-medium whitespace-nowrap text-white">{money(o.quote_total)}</p> : <Badge tone="amber">Awaiting quote</Badge>}
                  </div>
                  <ChevronRight className="hidden size-5 shrink-0 text-ink-400 sm:block" aria-hidden />
                </Link>
                <div className="flex justify-end border-t border-white/8 px-4 py-2.5 sm:px-5">
                  <ButtonLink to={`/order/new?reorder=${o.id}`} variant="ghost" size="sm">
                    <RotateCcw className="size-4" aria-hidden /> Reorder
                  </ButtonLink>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
