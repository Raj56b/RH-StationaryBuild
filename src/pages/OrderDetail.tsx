import { CheckCircle2, MessageCircle, MessageSquareWarning, Receipt, RotateCcw, Upload } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { CustomerDeliveryConfirm, DeliveryRecordPanel } from '../components/DeliveryProof';
import { ChildPanel, DeliveryPanel } from '../components/OrderReference';
import { StatusBadge, StatusTimeline } from '../components/StatusTimeline';
import { Alert, Badge, Button, ButtonLink, Panel, Spinner, Textarea } from '../components/ui';
import { BankDetails } from './order/StepReview';
import { useAuth } from '../context/AuthContext';
import { isPdf, prepareFile, signedUrls, uploadFile } from '../lib/files';
import { money, shortDate } from '../lib/format';
import { fetchOrder } from '../lib/orders';
import { friendlyError, supabase } from '../lib/supabase';
import type { Order, OrderWithRelations } from '../lib/types';
import { businessWaLink, customerOrderMessage } from '../lib/whatsapp';

export function QuoteBreakdown({ order }: { order: Order }) {
  const rows = [
    ['Books & stationery', order.quote_items_cost],
    ['Covering & labelling', order.quote_covering_cost],
    ['Delivery', order.quote_delivery_cost],
  ] as const;
  return (
    <div className="rounded-xl bg-paper p-4">
      <dl className="space-y-1.5">
        {rows.map(([label, v]) => (
          <div key={label} className="flex justify-between gap-4 text-[0.98rem]">
            <dt className="text-ink-500">{label}</dt>
            <dd className="text-ink-800 tabular-nums">{money(v ?? 0)}</dd>
          </div>
        ))}
        <div className="flex justify-between gap-4 border-t border-ink-200 pt-2 text-lg font-bold">
          <dt>Total</dt>
          <dd className="tabular-nums">{money(order.quote_total)}</dd>
        </div>
      </dl>
      {order.quote_notes && <p className="mt-3 text-[0.95rem] text-ink-600">{order.quote_notes}</p>}
    </div>
  );
}

const SLIP_STATUS = { unpaid: ['amber', 'Not paid yet'], slip_uploaded: ['indigo', 'Slip received, checking'], paid: ['emerald', 'Paid'] } as const;

export default function OrderDetail() {
  const { id = '' } = useParams();
  const [params] = useSearchParams();
  const { user } = useAuth();
  const [order, setOrder] = useState<OrderWithRelations | null | undefined>(undefined);
  const [urls, setUrls] = useState<Record<string, string>>({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState<'' | 'approve' | 'changes' | 'slip'>('');
  const [showChanges, setShowChanges] = useState(false);
  const [changeNote, setChangeNote] = useState('');
  const [flash, setFlash] = useState('');

  const load = useCallback(async () => {
    try {
      const o = await fetchOrder(id);
      setOrder(o);
      if (o) {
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

  async function respond(approve: boolean) {
    setBusy(approve ? 'approve' : 'changes');
    setError('');
    const { error: err } = await supabase.rpc('customer_respond_quote', { p_order_id: id, p_approve: approve, p_note: approve ? null : changeNote });
    setBusy('');
    if (err) return setError(friendlyError(err));
    setShowChanges(false);
    setChangeNote('');
    setFlash(approve ? 'Quote approved. We’re starting on your order.' : 'Thanks. We’ll revise the quote and send it again.');
    load();
  }

  async function uploadSlip(file: File | undefined) {
    if (!file || !user || !order) return;
    setError('');
    setBusy('slip');
    try {
      const prepared = await prepareFile(file);
      if (prepared.error || !prepared.file) throw new Error(prepared.error);
      const up = await uploadFile(prepared.file, `${user.id}/${order.id}/payment`);
      const { error: err } = await supabase.rpc('customer_attach_payment_slip', { p_order_id: order.id, p_path: up.path });
      if (err) throw err;
      setFlash('Payment slip uploaded. We’ll confirm it shortly.');
      await load();
    } catch (e) {
      setError(friendlyError(e));
    } finally {
      setBusy('');
    }
  }

  if (order === undefined) return <Spinner label="Loading order…" />;
  if (!order)
    return (
      <div className="mx-auto max-w-xl px-4 py-12">
        <Alert tone="error" title="We couldn’t find this order">
          {error || 'It may belong to a different account.'}{' '}
          <Link to="/orders" className="font-bold underline">
            Back to my orders
          </Link>
        </Alert>
      </div>
    );

  const quoteVisible = order.quote_total !== null && order.status !== 'order_received';
  const canSlip = order.payment_method === 'bank_transfer' && !['order_received', 'cancelled'].includes(order.status);
  const slipUrl = order.payment_slip_url ? urls[order.payment_slip_url] : undefined;
  const [slipTone, slipLabel] = SLIP_STATUS[order.payment_status];

  const quoteSlot = quoteVisible ? (
    <div className="space-y-3">
      <QuoteBreakdown order={order} />
      {order.status === 'quote_sent' && (
        <>
          <div className="flex flex-wrap gap-2">
            <Button size="lg" className="flex-1 basis-56" loading={busy === 'approve'} onClick={() => respond(true)} icon={<CheckCircle2 className="size-5" aria-hidden />}>
              Approve quote
            </Button>
            <Button size="lg" variant="secondary" className="flex-1 basis-56" onClick={() => setShowChanges((s) => !s)} icon={<MessageSquareWarning className="size-5" aria-hidden />}>
              Request changes
            </Button>
          </div>
          {showChanges && (
            <div className="space-y-3 rounded-xl bg-white p-4 ring-1 ring-ink-200">
              <Textarea label="What should we change?" placeholder="e.g. Remove the lunch box, we already have one" value={changeNote} onChange={(e) => setChangeNote(e.target.value)} />
              <Button variant="primary" loading={busy === 'changes'} disabled={!changeNote.trim()} onClick={() => respond(false)}>
                Send change request
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  ) : undefined;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:py-10">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link to="/orders" className="text-sm font-bold text-brand-600 hover:underline">
            My orders
          </Link>
          <h1 className="mt-1 flex flex-wrap items-center gap-3 text-3xl font-extrabold sm:text-4xl">
            {order.order_code} <StatusBadge status={order.status} />
          </h1>
          <p className="mt-1 text-ink-500">Placed {shortDate(order.created_at)}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href={businessWaLink(customerOrderMessage(order.order_code, order.delivery_details.full_name))}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#1f9d55] px-4 font-bold text-white hover:bg-[#188548]"
          >
            <MessageCircle className="size-5" aria-hidden /> WhatsApp us
          </a>
          <ButtonLink to={`/order/new?reorder=${order.id}`} variant="secondary">
            <RotateCcw className="size-4" aria-hidden /> Reorder
          </ButtonLink>
        </div>
      </div>

      {params.get('placed') && (
        <Alert tone="success" title={`Order placed. Your code is ${order.order_code}.`} className="mb-5">
          We’re checking your list now and will send the quote here and by {order.delivery_details.phone_primary_whatsapp ? 'WhatsApp' : 'email'}. Nothing to pay yet.
        </Alert>
      )}
      {flash && (
        <Alert tone="success" className="mb-5">
          {flash}
        </Alert>
      )}
      {error && (
        <Alert tone="error" className="mb-5">
          {error}
        </Alert>
      )}
      {order.change_request && order.status === 'order_received' && (
        <Alert tone="warn" title="You asked for changes" className="mb-5">
          “{order.change_request}” We’ll send a revised quote soon.
        </Alert>
      )}

      {order.status === 'out_for_delivery' && (
        <div className="mb-5">
          <CustomerDeliveryConfirm
            order={order}
            onConfirmed={async () => {
              setFlash('Thank you! Delivery confirmed. Have a great school year.');
              window.scrollTo({ top: 0, behavior: 'smooth' });
              await load();
            }}
          />
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <div className="space-y-5">
          <Panel>
            <h2 className="mb-5 text-xl font-bold">Progress</h2>
            <StatusTimeline status={order.status} history={order.order_status_history} slot={{ quote_sent: quoteSlot }} />
          </Panel>

          {order.order_children.map((c) => (
            <ChildPanel key={c.id} child={c} urls={urls} />
          ))}
        </div>

        <div className="space-y-5">
          <Panel>
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 text-xl font-bold">
                <Receipt className="size-5 text-ink-500" aria-hidden /> Payment
              </h2>
              <Badge tone={slipTone}>{slipLabel}</Badge>
            </div>
            <p className="text-ink-700">{order.payment_method === 'cod' ? 'Cash on delivery' : 'Bank transfer'}</p>
            {quoteVisible && <p className="mt-1 text-2xl font-extrabold tabular-nums">{money(order.quote_total)}</p>}

            {order.payment_method === 'bank_transfer' && (
              <div className="mt-4 space-y-4">
                <BankDetails />
                {canSlip ? (
                  <div>
                    {slipUrl && (
                      <a href={slipUrl} target="_blank" rel="noopener noreferrer" className="mb-3 block overflow-hidden rounded-xl ring-1 ring-ink-100">
                        {order.payment_slip_url && isPdf({ type: '', name: order.payment_slip_url }) ? (
                          <span className="block p-4 font-bold text-brand-600">View uploaded slip (PDF)</span>
                        ) : (
                          <img src={slipUrl} alt="Uploaded payment slip" className="max-h-64 w-full object-contain" />
                        )}
                      </a>
                    )}
                    {order.payment_status !== 'paid' && (
                      <label className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-ink-800 px-4 font-bold text-white hover:bg-ink-700">
                        <Upload className="size-4" aria-hidden />
                        {busy === 'slip' ? 'Uploading…' : order.payment_slip_url ? 'Replace payment slip' : 'Upload payment slip'}
                        <input type="file" accept="image/*,.pdf" className="sr-only" disabled={busy === 'slip'} onChange={(e) => uploadSlip(e.target.files?.[0])} />
                      </label>
                    )}
                  </div>
                ) : (
                  order.status === 'order_received' && <p className="text-sm text-ink-500">Slip upload opens once your quote is ready.</p>
                )}
              </div>
            )}
          </Panel>

          <DeliveryRecordPanel order={order} urls={urls} />
          <DeliveryPanel order={order} />
        </div>
      </div>
    </div>
  );
}
