import { ArrowRight, BadgeCheck, Banknote, MessageCircle, Printer, Send } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AdminDeliveryPanel } from '../../components/DeliveryProof';
import { ChildPanel, DeliveryPanel } from '../../components/OrderReference';
import { StatusBadge, StatusTimeline } from '../../components/StatusTimeline';
import { Alert, Badge, Button, ButtonLink, Input, Panel, Select, Spinner, Textarea, cx } from '../../components/ui';
import { siteConfig } from '../../config/siteConfig';
import { isPdf, signedUrls } from '../../lib/files';
import { joinNames, money, shortDate } from '../../lib/format';
import { fetchOrder } from '../../lib/orders';
import { STAGES, STATUS_LABEL, nextStatus } from '../../lib/status';
import { friendlyError, supabase } from '../../lib/supabase';
import type { OrderStatus, OrderWithRelations, PaymentStatus } from '../../lib/types';
import { adminStatusMessage, waLink } from '../../lib/whatsapp';
import { QuoteBreakdown } from '../OrderDetail';

const num = (s: string) => (s.trim() === '' ? null : Math.max(0, Number(s)));

export default function AdminOrderDetail() {
  const { id = '' } = useParams();
  const [order, setOrder] = useState<OrderWithRelations | null | undefined>(undefined);
  const [urls, setUrls] = useState<Record<string, string>>({});
  const [error, setError] = useState('');
  const [flash, setFlash] = useState('');
  const [busy, setBusy] = useState('');

  const [quote, setQuote] = useState({ items: '', covering: '', delivery: String(siteConfig.defaultDeliveryFee), notes: '' });
  const [target, setTarget] = useState<OrderStatus>('order_received');
  const [note, setNote] = useState('');
  const [revising, setRevising] = useState(false);
  const [quoteJustSent, setQuoteJustSent] = useState(false);

  const load = useCallback(async () => {
    try {
      const o = await fetchOrder(id);
      setOrder(o);
      if (o) {
        setTarget(nextStatus(o.status) ?? o.status);
        setQuote({
          items: o.quote_items_cost?.toString() ?? '',
          covering: o.quote_covering_cost?.toString() ?? '',
          delivery: (o.quote_delivery_cost ?? siteConfig.defaultDeliveryFee).toString(),
          notes: o.quote_notes ?? '',
        });
        const paths = o.order_children.flatMap((c) => c.uploaded_files.map((f) => f.path));
        if (o.payment_slip_url) paths.push(o.payment_slip_url);
        for (const f of o.delivery_proof ?? []) paths.push(f.path);
        if (o.delivery_signature) paths.push(o.delivery_signature);
        setUrls(await signedUrls(paths));
      }
    } catch (e) {
      setError(friendlyError(e));
      setOrder(null);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  async function run(label: string, fn: () => Promise<void>, done: string) {
    setBusy(label);
    setError('');
    setFlash('');
    try {
      await fn();
      setFlash(done);
      await load();
      return true;
    } catch (e) {
      setError(friendlyError(e));
      return false;
    } finally {
      setBusy('');
    }
  }

  async function setStatus(status: OrderStatus, customerNote: string | null) {
    if (status === 'quote_sent' && order?.quote_total == null) {
      throw new Error('Fill in the quote above and tap “Send quote”. That moves the order to Quote Sent.');
    }
    const { error: e1 } = await supabase.from('orders').update({ status }).eq('id', id);
    if (e1) throw e1;
    const { error: e2 } = await supabase.from('order_status_history').insert({ order_id: id, status, note: customerNote?.trim() || null });
    if (e2) throw e2;
  }

  if (order === undefined) return <Spinner label="Loading order…" />;
  if (!order)
    return (
      <div className="mx-auto max-w-xl px-4 py-12">
        <Alert tone="error" title="Order not found">
          {error} <Link to="/admin" className="font-medium underline">Back to orders</Link>
        </Alert>
      </div>
    );

  const d = order.delivery_details;
  // While pricing, the book list comes first: beside the quote on desktop, above it on a phone.
  const pricing = order.status === 'order_received';
  const childPanels = order.order_children.map((c) => <ChildPanel key={c.id} child={c} urls={urls} admin />);
  const childNames = joinNames(order.order_children.map((c) => c.child_name.split(' ')[0]));
  const total = (num(quote.items) ?? 0) + (num(quote.covering) ?? 0) + (num(quote.delivery) ?? 0);
  const trackUrl = `${window.location.origin}${window.location.pathname}#/orders/${order.id}`;
  const waText = adminStatusMessage(order, childNames, trackUrl);
  const next = nextStatus(order.status);
  const slipUrl = order.payment_slip_url ? urls[order.payment_slip_url] : undefined;

  const sendQuote = () =>
    run(
      'quote',
      async () => {
        if (num(quote.items) === null && num(quote.covering) === null) throw new Error('Enter at least the books or covering cost.');
        const { error: e1 } = await supabase
          .from('orders')
          .update({
            quote_items_cost: num(quote.items),
            quote_covering_cost: num(quote.covering),
            quote_delivery_cost: num(quote.delivery),
            quote_notes: quote.notes.trim() || null,
            change_request: null,
            status: 'quote_sent',
          })
          .eq('id', id);
        if (e1) throw e1;
        const { error: e2 } = await supabase
          .from('order_status_history')
          .insert({ order_id: id, status: 'quote_sent', note: `Your quote is ${money(total)}. Approve it below to get started.` });
        if (e2) throw e2;
        setRevising(false);
      },
      'Quote sent. The customer gets an email with the quote.',
    ).then((ok) => setQuoteJustSent(ok));

  const setPayment = (payment_status: PaymentStatus) =>
    run(
      'pay',
      async () => {
        const { error: e } = await supabase.from('orders').update({ payment_status }).eq('id', id);
        if (e) throw e;
      },
      payment_status === 'paid' ? 'Marked as paid.' : 'Payment status updated.',
    );

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:py-10">
      <div className="no-print mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link to="/admin" className="text-sm font-medium text-brand-300 hover:underline">
            All orders
          </Link>
          <h1 className="mt-1 flex flex-wrap items-center gap-3 text-3xl font-semibold sm:text-4xl">
            {order.order_code} <StatusBadge status={order.status} />
          </h1>
          <p className="mt-1 text-ink-200">
            {d.full_name}, placed {shortDate(order.created_at)}
            {order.needed_by_date && `, needed by ${shortDate(order.needed_by_date)}`}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href={waLink(d.phone_primary, waText)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#1f9d55] px-4 font-medium text-white hover:bg-[#188548]"
          >
            <MessageCircle className="size-5" aria-hidden /> WhatsApp customer
          </a>
          <ButtonLink to={`/admin/orders/${order.id}/labels`} variant="secondary">
            <Printer className="size-4" aria-hidden /> Print name cards
          </ButtonLink>
        </div>
      </div>

      {flash && <Alert tone="success" className="mb-5">{flash}</Alert>}
      {quoteJustSent && order.status === 'quote_sent' && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-emerald-400/10 p-4 ring-1 ring-emerald-400/30">
          <p className="text-[0.95rem] text-emerald-100">
            <strong>Now send it on WhatsApp.</strong> The quote message is ready. Tap the button, then tap Send in WhatsApp.
          </p>
          <a
            href={waLink(d.phone_primary, waText)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setQuoteJustSent(false)}
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#1f9d55] px-4 font-medium text-white hover:bg-[#188548]"
          >
            <MessageCircle className="size-5" aria-hidden /> Send quote on WhatsApp
          </a>
        </div>
      )}
      {error && <Alert tone="error" className="mb-5">{error}</Alert>}
      {order.change_request && order.status === 'order_received' && (
        <Alert tone="warn" title="Customer asked for changes" className="mb-5">
          “{order.change_request}”
        </Alert>
      )}
      {order.payment_method === 'cod' && order.status === 'delivered' && order.payment_status !== 'paid' && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-amber-400/10 p-4 ring-1 ring-amber-400/30">
          <p className="flex min-w-0 flex-1 basis-64 items-start gap-3 text-[0.95rem] text-amber-100">
            <Banknote className="mt-0.5 size-5 shrink-0 text-amber-300" aria-hidden />
            <span>
              <strong>Collected the cash?</strong> This cash-on-delivery order is delivered but not marked as paid
              {order.quote_total !== null && (
                <>
                  . Amount due: <strong className="tabular-nums">{money(order.quote_total)}</strong>
                </>
              )}
              .
            </span>
          </p>
          <Button loading={busy === 'pay'} onClick={() => setPayment('paid')} icon={<BadgeCheck className="size-5" aria-hidden />}>
            Yes, mark as paid
          </Button>
        </div>
      )}

      <div className={cx('grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]', pricing && 'lg:grid-rows-[auto_1fr]')}>
        {pricing && <div className="space-y-6 lg:col-start-2 lg:row-start-1">{childPanels}</div>}

        <div className={cx('space-y-6', pricing && 'lg:col-start-1 lg:row-span-2 lg:row-start-1')}>
          {/* Quote builder */}
          <Panel>
            <h2 className="mb-5 text-xl font-medium">Quote</h2>
            {order.quote_total !== null && order.status !== 'order_received' && !revising ? (
              <div className="space-y-3">
                <QuoteBreakdown order={order} />
                <p className="text-sm text-ink-200">
                  {order.status === 'quote_sent' ? 'Waiting for the customer to approve.' : 'Approved by the customer.'}
                </p>
                {order.status === 'quote_sent' && (
                  <Button variant="secondary" size="sm" onClick={() => setRevising(true)}>
                    Revise quote
                  </Button>
                )}
              </div>
            ) : (
              <div className="space-y-6">
                <div className="grid gap-x-4 gap-y-6 sm:grid-cols-3">
                  <Input label="Books & stationery" type="number" inputMode="decimal" min={0} value={quote.items} onChange={(e) => setQuote({ ...quote, items: e.target.value })} />
                  <Input label="Covering & labels" type="number" inputMode="decimal" min={0} value={quote.covering} onChange={(e) => setQuote({ ...quote, covering: e.target.value })} />
                  <Input label="Delivery" type="number" inputMode="decimal" min={0} value={quote.delivery} onChange={(e) => setQuote({ ...quote, delivery: e.target.value })} />
                </div>
                <Textarea label="Note for the customer" optional rows={2} placeholder="e.g. Atlas pencils out of stock, replaced with Nataraj" value={quote.notes} onChange={(e) => setQuote({ ...quote, notes: e.target.value })} />
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-night-900 px-4 py-3">
                  <span className="text-ink-200">Total</span>
                  <span className="text-xl font-semibold tabular-nums">{money(total)}</span>
                </div>
                <Button className="w-full" size="lg" loading={busy === 'quote'} onClick={sendQuote} icon={<Send className="size-4" aria-hidden />}>
                  Send quote
                </Button>
              </div>
            )}
          </Panel>

          {/* Status updater */}
          <Panel>
            <h2 className="mb-5 text-xl font-medium">Update status</h2>
            {next === 'quote_sent' && order.quote_total === null ? (
              <p className="mb-6 rounded-xl bg-night-900 px-4 py-3 text-[0.95rem] text-ink-200">
                Next step: fill in the quote above and tap <strong>Send quote</strong>. The customer can then approve it.
              </p>
            ) : next && order.status !== 'cancelled' && (
              <Button
                className="mb-6 w-full"
                size="lg"
                loading={busy === 'advance'}
                onClick={() => run('advance', () => setStatus(next, note), `Moved to ${STATUS_LABEL[next]}.`).then((ok) => ok && setNote(''))}
                icon={<ArrowRight className="size-5" aria-hidden />}
              >
                Move to {STATUS_LABEL[next]}
              </Button>
            )}
            <div className="space-y-6">
              <Select label="Or set any status" value={target} onChange={(e) => setTarget(e.target.value as OrderStatus)}>
                {STAGES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
                <option value="cancelled">Cancelled</option>
              </Select>
              <Textarea label="Note the customer will see" optional rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Rider will call 30 minutes before arriving" />
              <Button
                variant="secondary"
                className="w-full"
                loading={busy === 'set'}
                disabled={target === order.status && !note.trim()}
                onClick={() => run('set', () => setStatus(target, note), `Status set to ${STATUS_LABEL[target]}.`).then((ok) => ok && setNote(''))}
              >
                {target === order.status ? 'Add note' : `Set to ${STATUS_LABEL[target]}`}
              </Button>
            </div>
            <details className="mt-6 rounded-xl bg-night-900 p-4">
              <summary className="cursor-pointer font-medium text-ink-100">Preview WhatsApp message</summary>
              <p className="mt-3 text-[0.95rem] whitespace-pre-line text-ink-100">{waText}</p>
            </details>
          </Panel>

          <Panel>
            <h2 className="mb-5 text-xl font-medium">History</h2>
            <StatusTimeline status={order.status} history={order.order_status_history} />
          </Panel>
        </div>

        <div className={cx('space-y-6', pricing && 'self-start lg:col-start-2 lg:row-start-2')}>
          <DeliveryPanel order={order} showMap />

          <Panel>
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2 className="text-xl font-medium">Payment</h2>
              <Badge tone={order.payment_status === 'paid' ? 'emerald' : order.payment_status === 'slip_uploaded' ? 'amber' : 'slate'}>
                {order.payment_status === 'paid' ? 'Paid' : order.payment_status === 'slip_uploaded' ? 'Slip to check' : 'Unpaid'}
              </Badge>
            </div>
            <p className="text-ink-100">{order.payment_method === 'cod' ? 'Cash on delivery' : 'Bank transfer'}</p>
            {slipUrl && (
              <div className="mt-3">
                {isPdf({ type: '', name: order.payment_slip_url ?? '' }) ? (
                  <a href={slipUrl} target="_blank" rel="noopener noreferrer" className="font-medium text-brand-300 hover:underline">
                    Open payment slip (PDF)
                  </a>
                ) : (
                  <a href={slipUrl} target="_blank" rel="noopener noreferrer" className="block overflow-hidden rounded-xl ring-1 ring-white/8">
                    <img src={slipUrl} alt="Payment slip" className="max-h-72 w-full object-contain" />
                  </a>
                )}
                <a href={`${slipUrl}&download=slip-${order.order_code}`} className="mt-2 inline-block text-sm font-medium text-brand-300 hover:underline">
                  Download slip
                </a>
              </div>
            )}
            <div className="mt-4 flex flex-wrap gap-2">
              {order.payment_status !== 'paid' ? (
                <Button size="sm" loading={busy === 'pay'} onClick={() => setPayment('paid')} icon={<BadgeCheck className="size-4" aria-hidden />}>
                  Mark as paid
                </Button>
              ) : (
                <Button size="sm" variant="secondary" loading={busy === 'pay'} onClick={() => setPayment(order.payment_slip_url ? 'slip_uploaded' : 'unpaid')}>
                  Undo paid
                </Button>
              )}
            </div>
          </Panel>

          {(['out_for_delivery', 'delivered'].includes(order.status) || order.delivery_proof?.length > 0) && (
            <AdminDeliveryPanel key={order.updated_at} order={order} urls={urls} onChanged={load} />
          )}

          {!pricing && childPanels}
        </div>
      </div>
    </div>
  );
}
