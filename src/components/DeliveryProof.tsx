import { Camera, FileText, PackageCheck, Trash2, Upload } from 'lucide-react';
import { useRef, useState } from 'react';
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

/** Photos of the signed delivery note or handover, so there is a record the customer received the package. */
export function DeliveryProofPanel({ order, urls, admin, onChanged }: Props) {
  const proof: UploadedFile[] = order.delivery_proof ?? [];
  const [receivedBy, setReceivedBy] = useState(order.received_by ?? '');
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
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
          At handover, photograph the signed delivery note, or the package with the person who took it. The customer can see these too.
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
                  {url && !isPdf(f) ? (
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
          <div className="flex flex-wrap gap-2">
            <Button size="sm" loading={busy === 'upload'} onClick={() => cameraRef.current?.click()} icon={<Camera className="size-4" aria-hidden />}>
              Take photo
            </Button>
            <Button size="sm" variant="secondary" disabled={busy === 'upload'} onClick={() => fileRef.current?.click()} icon={<Upload className="size-4" aria-hidden />}>
              Choose file
            </Button>
          </div>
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
        </div>
      )}
      {error && <Alert tone="error" className="mt-4">{error}</Alert>}
    </Panel>
  );
}
