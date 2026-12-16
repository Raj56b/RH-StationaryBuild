import { BadgeCheck, Camera, Check, Eraser, FileText, KeyRound, PackageCheck, RefreshCw, Trash2, TriangleAlert, Upload } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { siteConfig } from '../config/siteConfig';
import { ACCEPT, isPdf, prepareFile, uploadFile } from '../lib/files';
import { dateTime } from '../lib/format';
import { STORAGE_BUCKET, friendlyError, supabase } from '../lib/supabase';
import type { OrderWithRelations, UploadedFile } from '../lib/types';
import { Alert, Button, Input, Panel } from './ui';

/*
 * Proof of delivery comes from the customer, never from us:
 *  - they sign on their own phone, signed in to their own account, or
 *  - they read a 4-digit code (shown only to them) to the delivery person.
 * The database refuses any other way of writing a confirmation (schema.sql 3c, 5d-5f).
 */

/** Finger or stylus signature. */
function SignaturePad({ busy, saveLabel, disabled, onSave }: { busy: boolean; saveLabel: string; disabled?: boolean; onSave: (blob: Blob) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const [hasInk, setHasInk] = useState(false);

  const reset = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(canvas.clientWidth * dpr);
    canvas.height = Math.round(canvas.clientHeight * dpr);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#1c2554';
    ctx.lineWidth = 2.6 * dpr;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    setHasInk(false);
  }, []);

  useEffect(() => {
    reset();
  }, [reset]);

  const point = (canvas: HTMLCanvasElement, clientX: number, clientY: number) => {
    const rect = canvas.getBoundingClientRect();
    return { x: ((clientX - rect.left) / rect.width) * canvas.width, y: ((clientY - rect.top) / rect.height) * canvas.height };
  };

  return (
    <div className="space-y-3">
      <div className="relative">
        <canvas
          ref={canvasRef}
          aria-label="Signature area. Sign with your finger."
          className="h-48 w-full touch-none rounded-xl bg-white ring-1 ring-white/12"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            const ctx = e.currentTarget.getContext('2d');
            const p = point(e.currentTarget, e.clientX, e.clientY);
            drawing.current = true;
            ctx?.beginPath();
            ctx?.moveTo(p.x, p.y);
            ctx?.lineTo(p.x + 0.1, p.y + 0.1);
            ctx?.stroke();
            setHasInk(true);
          }}
          onPointerMove={(e) => {
            if (!drawing.current) return;
            const canvas = e.currentTarget;
            const ctx = canvas.getContext('2d');
            const events = e.nativeEvent.getCoalescedEvents?.() ?? [e.nativeEvent];
            for (const ev of events) {
              const p = point(canvas, ev.clientX, ev.clientY);
              ctx?.lineTo(p.x, p.y);
            }
            ctx?.stroke();
          }}
          onPointerUp={() => (drawing.current = false)}
          onPointerCancel={() => (drawing.current = false)}
        />
        {hasInk ? (
          <Button size="sm" variant="secondary" className="absolute top-2 right-2" disabled={busy} onClick={reset} icon={<Eraser className="size-4" aria-hidden />}>
            Clear
          </Button>
        ) : (
          <span className="pointer-events-none absolute inset-x-0 bottom-6 mx-6 border-t border-dashed border-white/12 pt-1 text-center text-sm text-ink-300">
            Sign here with your finger
          </span>
        )}
      </div>
      <Button
        size="lg"
        className="w-full"
        loading={busy}
        disabled={!hasInk || disabled}
        onClick={() => canvasRef.current?.toBlob((b) => b && onSave(b), 'image/png')}
        icon={<Check className="size-5" aria-hidden />}
      >
        {saveLabel}
      </Button>
    </div>
  );
}

/** Customer, while the order is out for delivery: sign to confirm, or read out the code. */
export function CustomerDeliveryConfirm({ order, onConfirmed }: { order: OrderWithRelations; onConfirmed: () => Promise<void> | void }) {
  const [name, setName] = useState(order.delivery_details.full_name ?? '');
  const [code, setCode] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let live = true;
    supabase.rpc('customer_delivery_code', { p_order_id: order.id }).then(({ data }) => {
      if (live && typeof data === 'string') setCode(data);
    });
    return () => {
      live = false;
    };
  }, [order.id]);

  async function confirm(blob: Blob) {
    setBusy(true);
    setError('');
    try {
      const file = new File([blob], 'customer-signature.png', { type: 'image/png' });
      const up = await uploadFile(file, `${order.user_id}/${order.id}/delivery`);
      const { error: e } = await supabase.rpc('customer_confirm_delivery', { p_order_id: order.id, p_signature_path: up.path, p_received_by: name.trim() || null });
      if (e) throw e;
      await onConfirmed();
    } catch (e) {
      setError(friendlyError(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Panel className="ring-2 ring-brand-400/35">
      <h2 className="mb-1 flex items-center gap-2 text-xl font-medium">
        <PackageCheck className="size-6 text-emerald-400" aria-hidden /> Got your books?
      </h2>
      <p className="mb-5 text-ink-200">
        When our delivery person hands you the package, sign below and tap <strong>Confirm</strong>. This is your receipt. Please only confirm once the books are in your hands.
      </p>

      <div className="space-y-6">
        <Input label="Received by" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" autoComplete="name" />
        <SignaturePad busy={busy} saveLabel="Confirm I received my order" onSave={confirm} />
        {error && <Alert tone="error">{error}</Alert>}
      </div>

      {code && (
        <>
          <div className="my-6 flex items-center gap-3 text-sm font-medium text-ink-300" aria-hidden>
            <span className="h-px flex-1 bg-white/12" /> or <span className="h-px flex-1 bg-white/12" />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-brand-500/10 p-4 ring-2 ring-brand-400/35 sm:p-5">
            <div className="min-w-0 flex-1 basis-56">
              <p className="flex items-center gap-2 text-lg font-medium text-white">
                <KeyRound className="size-5 text-brand-300" aria-hidden /> Can’t sign on this phone?
              </p>
              <p className="mt-1 text-[0.95rem] text-ink-100">
                Read this code to the delivery person instead. <strong>Only you can see it</strong>, so don’t share it before the books arrive.
              </p>
            </div>
            <p
              className="rounded-xl bg-night-850 py-3 pr-2.5 pl-5 font-mono text-4xl font-semibold tracking-[0.3em] text-white tabular-nums shadow-sm ring-1 ring-brand-400/35"
              aria-label={`Delivery code ${code.split('').join(' ')}`}
            >
              {code}
            </p>
          </div>
        </>
      )}
    </Panel>
  );
}

/** What happened at handover. Shared by the customer and admin views. */
function ConfirmationSummary({ order, urls, admin }: { order: OrderWithRelations; urls: Record<string, string>; admin?: boolean }) {
  const sigUrl = order.delivery_signature ? urls[order.delivery_signature] : undefined;
  if (order.delivery_confirmed_at) {
    const how = order.delivery_confirmed_via === 'code' ? 'with the delivery code' : 'with a signature';
    return (
      <div className="space-y-3 rounded-xl bg-emerald-400/10 p-4 ring-1 ring-emerald-400/30">
        <p className="flex items-start gap-2 font-medium text-emerald-100">
          <BadgeCheck className="mt-0.5 size-5 shrink-0" aria-hidden />
          <span>
            {admin ? 'Confirmed by the customer' : 'You confirmed this delivery'} {how}
          </span>
        </p>
        <p className="text-[0.95rem] text-emerald-100">
          Received by {order.received_by ?? 'the customer'} on {dateTime(order.delivery_confirmed_at)}
          {admin && order.delivery_confirmed_via === 'signature' && ', signed on their own phone and account'}.
        </p>
        {sigUrl && (
          <a href={sigUrl} target="_blank" rel="noopener noreferrer" className="block rounded-lg bg-night-850 p-2 ring-1 ring-emerald-400/30">
            <img src={sigUrl} alt={`Signature of ${order.received_by ?? 'the customer'}`} className="mx-auto max-h-32 object-contain" />
          </a>
        )}
      </div>
    );
  }
  if (order.status === 'delivered') {
    return (
      <div className="rounded-xl bg-amber-400/10 p-4 ring-1 ring-amber-400/30">
        <p className="flex items-start gap-2 font-medium text-amber-100">
          <TriangleAlert className="mt-0.5 size-5 shrink-0" aria-hidden />
          Marked delivered by {siteConfig.businessName}
        </p>
        <p className="mt-1 text-[0.95rem] text-amber-100">
          {admin ? 'The customer didn’t confirm this delivery themselves.' : 'Something not right? WhatsApp us.'}
          {order.received_by && ` Received by ${order.received_by}.`}
        </p>
      </div>
    );
  }
  return null;
}

function PhotoGrid({ files, urls, onRemove, busy }: { files: UploadedFile[]; urls: Record<string, string>; onRemove?: (path: string) => void; busy?: string }) {
  if (!files.length) return null;
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {files.map((f) => {
        const url = urls[f.path];
        return (
          <li key={f.path} className="relative overflow-hidden rounded-xl bg-night-900 ring-1 ring-white/8">
            <a href={url} target="_blank" rel="noopener noreferrer" className="block aspect-[3/4]">
              {url && !isPdf(f) ? (
                <img src={url} alt={`Delivery photo: ${f.name}`} className="size-full object-cover" />
              ) : (
                <span className="flex size-full flex-col items-center justify-center gap-2 p-2 text-center text-sm text-ink-200">
                  <FileText className="size-7" aria-hidden />
                  <span className="line-clamp-2 break-all">{f.name}</span>
                </span>
              )}
            </a>
            {onRemove && (
              <button
                type="button"
                onClick={() => onRemove(f.path)}
                disabled={!!busy}
                className="absolute top-1.5 right-1.5 flex size-8 items-center justify-center rounded-full bg-night-950/80 text-ink-200 shadow hover:text-rose-300 disabled:opacity-50"
                aria-label={`Remove ${f.name}`}
              >
                <Trash2 className="size-4" aria-hidden />
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/** Customer, after delivery: the record of the handover. */
export function DeliveryRecordPanel({ order, urls }: { order: OrderWithRelations; urls: Record<string, string> }) {
  const photos = order.delivery_proof ?? [];
  if (order.status !== 'delivered' && !order.delivery_confirmed_at && !photos.length) return null;
  return (
    <Panel>
      <h2 className="mb-5 flex items-center gap-2 text-xl font-medium">
        <PackageCheck className="size-5 text-emerald-400" aria-hidden /> Proof of delivery
      </h2>
      <div className="space-y-4">
        <ConfirmationSummary order={order} urls={urls} />
        <PhotoGrid files={photos} urls={urls} />
      </div>
    </Panel>
  );
}

/** Admin: wait for the customer's confirmation, check their code, add handover photos. */
export function AdminDeliveryPanel({ order, urls, onChanged }: { order: OrderWithRelations; urls: Record<string, string>; onChanged: () => Promise<void> | void }) {
  const photos: UploadedFile[] = order.delivery_proof ?? [];
  const confirmed = !!order.delivery_confirmed_at;
  const waiting = order.status === 'out_for_delivery' && !confirmed;
  const [receivedBy, setReceivedBy] = useState(order.received_by ?? '');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const cameraRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  async function run(label: string, fn: () => Promise<void>) {
    setBusy(label);
    setError('');
    try {
      await fn();
    } catch (e) {
      setError(friendlyError(e));
    } finally {
      setBusy('');
    }
  }

  const update = async (patch: { delivery_proof?: UploadedFile[]; received_by?: string | null }) => {
    const { error: e } = await supabase.from('orders').update(patch).eq('id', order.id);
    if (e) throw e;
    await onChanged();
  };

  const checkCode = () =>
    run('code', async () => {
      const { data, error: e } = await supabase.rpc('admin_confirm_delivery_code', {
        p_order_id: order.id,
        p_code: code,
        p_received_by: receivedBy.trim() || null,
      });
      if (e) throw e;
      const result = data as { ok: boolean; attempts_left: number };
      if (result.ok) return onChanged();
      setCode('');
      throw new Error(
        result.attempts_left > 0
          ? `That code isn’t right. ${result.attempts_left} ${result.attempts_left === 1 ? 'try' : 'tries'} left.`
          : 'Too many wrong codes, so the code is locked. Ask the customer to sign on their phone instead.',
      );
    });

  const addFiles = (list: FileList | null) =>
    run('upload', async () => {
      try {
        if (!list?.length) return;
        const added: UploadedFile[] = [];
        for (const raw of Array.from(list)) {
          const { file, error: bad } = await prepareFile(raw);
          if (bad || !file) throw new Error(bad);
          added.push(await uploadFile(file, `${order.user_id}/${order.id}/delivery`));
        }
        await update({ delivery_proof: [...photos, ...added] });
      } finally {
        if (cameraRef.current) cameraRef.current.value = '';
        if (fileRef.current) fileRef.current.value = '';
      }
    });

  const removePhoto = (path: string) =>
    run(path, async () => {
      await update({ delivery_proof: photos.filter((f) => f.path !== path) });
      await supabase.storage.from(STORAGE_BUCKET).remove([path]);
    });

  return (
    <Panel>
      <h2 className="mb-5 flex items-center gap-2 text-xl font-medium">
        <PackageCheck className="size-5 text-emerald-400" aria-hidden /> Proof of delivery
      </h2>

      <div className="space-y-7">
        {waiting && (
          <>
            <div className="rounded-xl bg-brand-500/10 p-4 ring-1 ring-brand-400/35">
              <p className="font-medium text-white">Waiting for the customer to confirm</p>
              <p className="mt-1 text-[0.95rem] text-ink-200">
                At handover, ask them to open this order on their phone, sign, and tap <strong>Confirm I received my order</strong>. The order moves to Delivered by itself.
              </p>
              <Button size="sm" variant="secondary" className="mt-3" loading={busy === 'refresh'} onClick={() => run('refresh', async () => onChanged())} icon={<RefreshCw className="size-4" aria-hidden />}>
                Check again
              </Button>
            </div>

            <div className="space-y-3">
              <p className="font-medium text-white">Customer can’t sign on their phone?</p>
              <p className="-mt-2 text-[0.95rem] text-ink-200">Ask for the 4-digit code on their order page and enter it here.</p>
              <div className="grid gap-x-4 gap-y-6 sm:grid-cols-[minmax(0,1fr)_9rem]">
                <Input label="Received by" optional placeholder={order.delivery_details.full_name} value={receivedBy} onChange={(e) => setReceivedBy(e.target.value)} />
                <Input
                  label="Delivery code"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  className="font-mono text-lg tracking-[0.2em]"
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/[^\d ]/g, ''))}
                />
              </div>
              <Button loading={busy === 'code'} disabled={code.replace(/\D/g, '').length !== 4} onClick={checkCode} icon={<KeyRound className="size-4" aria-hidden />}>
                Confirm with code
              </Button>
            </div>
          </>
        )}

        <ConfirmationSummary order={order} urls={urls} admin />

        {order.status === 'delivered' && !confirmed && (
          <div className="flex flex-wrap items-end gap-2">
            <Input wrapClassName="min-w-48 flex-1" label="Received by" optional placeholder="e.g. Mrs Perera (mother)" value={receivedBy} onChange={(e) => setReceivedBy(e.target.value)} />
            <Button
              size="sm"
              variant="secondary"
              className="h-11"
              loading={busy === 'name'}
              disabled={(order.received_by ?? '') === receivedBy.trim()}
              onClick={() => run('name', () => update({ received_by: receivedBy.trim() || null }))}
            >
              Save
            </Button>
          </div>
        )}

        <div className="space-y-3">
          <p className="font-medium text-white">
            Package photo <span className="font-normal text-ink-200">(optional)</span>
          </p>
          <PhotoGrid files={photos} urls={urls} onRemove={removePhoto} busy={busy} />
          <input ref={cameraRef} type="file" accept="image/*" capture="environment" hidden onChange={(e) => addFiles(e.target.files)} />
          <input ref={fileRef} type="file" accept={ACCEPT} multiple hidden onChange={(e) => addFiles(e.target.files)} />
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="secondary" loading={busy === 'upload'} onClick={() => cameraRef.current?.click()} icon={<Camera className="size-4" aria-hidden />}>
              Take photo
            </Button>
            <Button size="sm" variant="secondary" disabled={busy === 'upload'} onClick={() => fileRef.current?.click()} icon={<Upload className="size-4" aria-hidden />}>
              Choose file
            </Button>
          </div>
        </div>

        {error && <Alert tone="error">{error}</Alert>}
      </div>
    </Panel>
  );
}
