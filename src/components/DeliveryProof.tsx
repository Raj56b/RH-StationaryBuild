import { Camera, Check, Eraser, FileText, PackageCheck, PenLine, Trash2, Upload } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ACCEPT, isPdf, prepareFile, uploadFile } from '../lib/files';
import { STORAGE_BUCKET, friendlyError, supabase } from '../lib/supabase';
import type { OrderWithRelations, UploadedFile } from '../lib/types';
import { Alert, Button, Input, Panel } from './ui';

interface Props {
  order: OrderWithRelations;
  urls: Record<string, string>;
  /** Admin mode adds upload, remove and "received by". */
  admin?: boolean;
  onChanged?: () => Promise<void> | void;
}

const isSignature = (f: UploadedFile) => f.name.startsWith('signature');

/** Finger or stylus signature on the delivery person's phone. */
function SignaturePad({ busy, onCancel, onSave }: { busy: boolean; onCancel: () => void; onSave: (blob: Blob) => void }) {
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
    <div className="space-y-3 rounded-xl bg-paper p-3 ring-1 ring-ink-100">
      <p className="text-[0.95rem] font-bold text-ink-700">Ask the person receiving the package to sign below</p>
      <canvas
        ref={canvasRef}
        aria-label="Signature area"
        className="h-48 w-full touch-none rounded-lg bg-white ring-1 ring-ink-200"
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
      <div className="flex flex-wrap gap-2">
        <Button size="sm" loading={busy} disabled={!hasInk} onClick={() => canvasRef.current?.toBlob((b) => b && onSave(b), 'image/png')} icon={<Check className="size-4" aria-hidden />}>
          Save signature
        </Button>
        <Button size="sm" variant="secondary" disabled={busy || !hasInk} onClick={reset} icon={<Eraser className="size-4" aria-hidden />}>
          Clear
        </Button>
        <Button size="sm" variant="ghost" disabled={busy} onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </div>
  );
}

/** Photos of the signed delivery note or handover, so there is a record the customer received the package. */
export function DeliveryProofPanel({ order, urls, admin, onChanged }: Props) {
  const proof: UploadedFile[] = order.delivery_proof ?? [];
  const [receivedBy, setReceivedBy] = useState(order.received_by ?? '');
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [signing, setSigning] = useState(false);
  const cameraRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  if (!admin && !proof.length && !order.received_by) return null;

  const save = async (patch: { delivery_proof?: UploadedFile[]; received_by?: string | null }) => {
    const { error: e } = await supabase.from('orders').update(patch).eq('id', order.id);
    if (e) throw e;
    await onChanged?.();
  };

  async function addFiles(list: FileList | null) {
    if (!list?.length) return;
    setBusy('upload');
    setError('');
    try {
      const added: UploadedFile[] = [];
      for (const raw of Array.from(list)) {
        const { file, error: bad } = await prepareFile(raw);
        if (bad || !file) throw new Error(bad);
        added.push(await uploadFile(file, `${order.user_id}/${order.id}/delivery`));
      }
      await save({ delivery_proof: [...proof, ...added] });
    } catch (e) {
      setError(friendlyError(e));
    } finally {
      setBusy('');
      if (cameraRef.current) cameraRef.current.value = '';
      if (fileRef.current) fileRef.current.value = '';
    }
  }

  async function saveSignature(blob: Blob) {
    setBusy('signature');
    setError('');
    try {
      const file = new File([blob], `signature-${Date.now()}.png`, { type: 'image/png' });
      const added = await uploadFile(file, `${order.user_id}/${order.id}/delivery`);
      const name = receivedBy.trim();
      await save({ delivery_proof: [...proof, added], ...(name ? { received_by: name } : {}) });
      setSigning(false);
    } catch (e) {
      setError(friendlyError(e));
    } finally {
      setBusy('');
    }
  }

  async function remove(path: string) {
    setBusy(path);
    setError('');
    try {
      await save({ delivery_proof: proof.filter((f) => f.path !== path) });
      await supabase.storage.from(STORAGE_BUCKET).remove([path]);
    } catch (e) {
      setError(friendlyError(e));
    } finally {
      setBusy('');
    }
  }

  async function saveReceivedBy() {
    setBusy('name');
    setError('');
    try {
      await save({ received_by: receivedBy.trim() || null });
    } catch (e) {
      setError(friendlyError(e));
    } finally {
      setBusy('');
    }
  }

  return (
    <Panel>
      <h2 className="mb-1 flex items-center gap-2 text-xl font-bold">
        <PackageCheck className="size-5 text-emerald-600" aria-hidden /> Proof of delivery
      </h2>
      {admin ? (
        <p className="mb-4 text-[0.95rem] text-ink-500">
          At handover, type the name of the person receiving the package and ask them to sign on your phone. You can add a photo too. The customer can see these.
        </p>
      ) : (
        order.received_by && <p className="mb-3 text-ink-700">Received by {order.received_by}</p>
      )}

      {proof.length > 0 && (
        <ul className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {proof.map((f) => {
            const url = urls[f.path];
            return (
              <li key={f.path} className="relative overflow-hidden rounded-xl bg-paper ring-1 ring-ink-100">
                <a href={url} target="_blank" rel="noopener noreferrer" className="block aspect-[3/4]">
                  {url && isSignature(f) ? (
                    <span className="flex size-full flex-col bg-white p-2">
                      <img src={url} alt="Signature of the person who received the package" className="min-h-0 flex-1 object-contain" />
                      <span className="text-center text-xs font-bold text-ink-500">Signature</span>
                    </span>
                  ) : url && !isPdf(f) ? (
                    <img src={url} alt={`Delivery proof: ${f.name}`} className="size-full object-cover" />
                  ) : (
                    <span className="flex size-full flex-col items-center justify-center gap-2 p-2 text-center text-sm text-ink-500">
                      <FileText className="size-7" aria-hidden />
                      <span className="line-clamp-2 break-all">{f.name}</span>
                    </span>
                  )}
                </a>
                {admin && (
                  <button
                    type="button"
                    onClick={() => remove(f.path)}
                    disabled={!!busy}
                    className="absolute top-1.5 right-1.5 flex size-8 items-center justify-center rounded-full bg-white/90 text-ink-500 shadow hover:text-rose-600 disabled:opacity-50"
                    aria-label={`Remove ${f.name}`}
                  >
                    <Trash2 className="size-4" aria-hidden />
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {admin && (
        <div className="space-y-4">
          <input ref={cameraRef} type="file" accept="image/*" capture="environment" hidden onChange={(e) => addFiles(e.target.files)} />
          <input ref={fileRef} type="file" accept={ACCEPT} multiple hidden onChange={(e) => addFiles(e.target.files)} />
          <div className="flex flex-wrap items-end gap-2">
            <Input
              wrapClassName="min-w-48 flex-1"
              label="Received by"
              optional
              placeholder="e.g. Mrs Perera (mother)"
              value={receivedBy}
              onChange={(e) => setReceivedBy(e.target.value)}
            />
            <Button
              size="sm"
              variant="secondary"
              className="h-11"
              loading={busy === 'name'}
              disabled={(order.received_by ?? '') === receivedBy.trim()}
              onClick={saveReceivedBy}
            >
              Save
            </Button>
          </div>
          {signing ? (
            <SignaturePad busy={busy === 'signature'} onCancel={() => setSigning(false)} onSave={saveSignature} />
          ) : (
            <Button className="w-full" onClick={() => setSigning(true)} icon={<PenLine className="size-5" aria-hidden />}>
              Get signature
            </Button>
          )}
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="secondary" loading={busy === 'upload'} onClick={() => cameraRef.current?.click()} icon={<Camera className="size-4" aria-hidden />}>
              Take photo
            </Button>
            <Button size="sm" variant="secondary" disabled={busy === 'upload'} onClick={() => fileRef.current?.click()} icon={<Upload className="size-4" aria-hidden />}>
              Choose file
            </Button>
          </div>
        </div>
      )}
      {error && <Alert tone="error" className="mt-4">{error}</Alert>}
    </Panel>
  );
}
