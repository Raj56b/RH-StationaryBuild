import { Camera, FileText, Loader2, Upload, X } from 'lucide-react';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { siteConfig } from '../config/siteConfig';
import { ACCEPT, isPdf, prepareFile } from '../lib/files';
import { fileSize } from '../lib/format';
import { cx } from './ui';

interface Props {
  files: File[];
  onChange: (files: File[]) => void;
  max?: number;
  label?: string;
  compact?: boolean;
}

function Thumb({ file, onRemove }: { file: File; onRemove: () => void }) {
  const url = useMemo(() => (isPdf(file) ? null : URL.createObjectURL(file)), [file]);
  useEffect(() => {
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [url]);
  return (
    <li className="group relative aspect-[3/4] overflow-hidden rounded-xl bg-paper ring-1 ring-ink-100">
      {url ? (
        <img src={url} alt={file.name} className="size-full object-cover" />
      ) : (
        <div className="flex size-full flex-col items-center justify-center gap-2 p-2 text-center text-ink-500">
          <FileText className="size-8" aria-hidden />
          <span className="line-clamp-2 text-xs break-all">{file.name}</span>
        </div>
      )}
      <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink-900/70 to-transparent px-2 pt-4 pb-1.5 text-xs text-white">
        {fileSize(file.size)}
      </span>
      <button
        type="button"
        onClick={onRemove}
        className="absolute top-1.5 right-1.5 flex size-8 items-center justify-center rounded-full bg-white/95 text-ink-800 shadow"
        aria-label={`Remove ${file.name}`}
      >
        <X className="size-4" />
      </button>
    </li>
  );
}

/** Photo / PDF picker with camera capture, instant thumbnails and remove buttons. */
export function FileUploader({ files, onChange, max = 10, label = 'Snap or upload the book list', compact }: Props) {
  const inputId = useId();
  const cameraId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  async function add(list: FileList | null) {
    if (!list?.length) return;
    setBusy(true);
    const errs: string[] = [];
    const next = [...files];
    for (const f of Array.from(list)) {
      if (next.length >= max) {
        errs.push(`You can add up to ${max} files.`);
        break;
      }
      const res = await prepareFile(f);
      if (res.error) errs.push(res.error);
      else if (res.file) next.push(res.file);
    }
    setErrors(errs);
    onChange(next);
    setBusy(false);
    if (inputRef.current) inputRef.current.value = '';
    if (cameraRef.current) cameraRef.current.value = '';
  }

  return (
    <div>
      <div className={cx('rounded-2xl border-2 border-dashed border-ink-200 bg-paper/60 text-center', compact ? 'p-4' : 'p-5')}>
        {!compact && <p className="font-bold text-ink-800">{label}</p>}
        {!compact && <p className="mt-0.5 text-sm text-ink-400">Photos or PDF, up to {siteConfig.maxUploadMb} MB each. Large photos are shrunk for you.</p>}
        <div className={cx('flex flex-wrap justify-center gap-2.5', !compact && 'mt-4')}>
          <label
            htmlFor={cameraId}
            className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-xl bg-ink-800 px-5 font-bold text-white hover:bg-ink-700 sm:hidden"
          >
            <Camera className="size-5" aria-hidden /> Take photo
          </label>
          <label
            htmlFor={inputId}
            className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-xl bg-white px-5 font-bold text-ink-800 ring-1 ring-inset ring-ink-200 hover:bg-ink-50"
          >
            <Upload className="size-5" aria-hidden /> {compact ? 'Choose file' : 'Choose files'}
          </label>
        </div>
        <input ref={cameraRef} id={cameraId} type="file" accept="image/*" capture="environment" className="sr-only" onChange={(e) => add(e.target.files)} />
        <input ref={inputRef} id={inputId} type="file" accept={ACCEPT} multiple={!compact} className="sr-only" onChange={(e) => add(e.target.files)} />
        {busy && (
          <p className="mt-3 inline-flex items-center gap-2 text-sm text-ink-500">
            <Loader2 className="size-4 animate-spin" aria-hidden /> Preparing photos…
          </p>
        )}
      </div>
      {errors.length > 0 && (
        <ul className="mt-2 space-y-1 text-sm text-rose-700" role="alert">
          {errors.map((e) => (
            <li key={e}>{e}</li>
          ))}
        </ul>
      )}
      {files.length > 0 && (
        <ul className="mt-3 grid grid-cols-3 gap-2.5 sm:grid-cols-4">
          {files.map((f, i) => (
            <Thumb key={`${f.name}-${f.size}-${i}`} file={f} onRemove={() => onChange(files.filter((_, k) => k !== i))} />
          ))}
        </ul>
      )}
    </div>
  );
}
