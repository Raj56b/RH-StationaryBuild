import { Camera, CheckCircle2, Loader2, Upload, X } from 'lucide-react';
import { useEffect, useId, useMemo, useRef, useState, type DragEvent } from 'react';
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

/** Rounded dashed outline that marches when active (drawn in SVG so the corners stay round). */
export function DashedFrame({ active, radius = 18 }: { active?: boolean; radius?: number }) {
  const gid = useId().replace(/:/g, '');
  return (
    <svg aria-hidden className="pointer-events-none absolute inset-[1px] size-[calc(100%-2px)] overflow-visible">
      <defs>
        <linearGradient id={`df-${gid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#c47cf5" />
          <stop offset="0.5" stopColor="#8b93f5" />
          <stop offset="1" stopColor="#5fe0cf" />
        </linearGradient>
      </defs>
      <rect
        width="100%"
        height="100%"
        rx={radius}
        fill="none"
        strokeWidth="2"
        strokeDasharray="9 8"
        stroke={active ? `url(#df-${gid})` : 'rgb(255 255 255 / 0.2)'}
        className={cx('transition-[stroke] duration-300', active && 'ants-run')}
      />
    </svg>
  );
}

/** A book list framed in a camera viewfinder. */
function SnapArt({ active }: { active: boolean }) {
  return (
    <svg viewBox="0 0 120 92" className={cx('snap-art mx-auto h-24 w-32 transition-transform duration-500 ease-out-expo', active && '-translate-y-1 scale-105')} aria-hidden>
      <defs>
        <linearGradient id="snap-glow" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#c47cf5" />
          <stop offset="1" stopColor="#5fe0cf" />
        </linearGradient>
      </defs>
      <ellipse cx="60" cy="84" rx="34" ry="4" fill="rgb(0 0 0 / 0.35)" />
      {/* the school's list, slightly tilted */}
      <g transform="rotate(-6 60 46)">
        <rect x="38" y="12" width="44" height="62" rx="4" fill="#f5f6fa" />
        <rect x="38" y="12" width="44" height="10" rx="4" fill="#e0c6a6" />
        <rect x="43" y="15.5" width="22" height="3" rx="1.5" fill="#7e5636" />
        {[28, 36, 44, 52, 60].map((y, i) => (
          <g key={y}>
            <rect x="43" y={y} width="4" height="4" rx="1" fill={i < 3 ? '#5263e0' : '#b9c0e0'} />
            <rect x="50" y={y + 0.8} width={i % 2 ? 20 : 26} height="2.4" rx="1.2" fill="#8e98c9" />
          </g>
        ))}
      </g>
      {/* viewfinder corners */}
      <g className="snap-corners" fill="none" stroke="url(#snap-glow)" strokeWidth="3" strokeLinecap="round">
        <path d="M26 20V8h12" />
        <path d="M94 20V8H82" />
        <path d="M26 66v12h12" />
        <path d="M94 66v12H82" />
      </g>
      {/* flash sparkle */}
      <path className="snap-flash" d="M100 6l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#fff" />
    </svg>
  );
}

function Thumb({ file, index, onRemove }: { file: File; index: number; onRemove: () => void }) {
  const url = useMemo(() => (isPdf(file) ? null : URL.createObjectURL(file)), [file]);
  useEffect(() => {
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [url]);
  const tilt = [-2.5, 1.8, -1.2, 2.4][index % 4];
  return (
    <li className="thumb-pop group relative" style={{ animationDelay: `${Math.min(index, 6) * 60}ms` }}>
      {/* a printed photo, taped on */}
      <div
        className="relative flex aspect-[3/4] flex-col rounded-lg bg-white p-1.5 pb-0 shadow-[0_14px_30px_-12px_rgb(0_0_0/0.75)] transition-[translate,rotate] duration-500 ease-out-expo [rotate:var(--tilt)] group-hover:-translate-y-1 group-hover:[rotate:0deg]"
        style={{ ['--tilt' as string]: `${tilt}deg` }}
      >
        <span aria-hidden className="absolute -top-2 left-1/2 z-[1] h-4 w-12 -translate-x-1/2 -rotate-3 rounded-[2px] bg-kraft-200/85 shadow-sm" />
        <div className="relative min-h-0 flex-1 overflow-hidden rounded-[5px] bg-paper">
          {url ? (
            <img src={url} alt={file.name} className="size-full object-cover" />
          ) : (
            <div className="flex size-full flex-col items-center justify-center gap-1.5 p-2 text-center">
              <svg viewBox="0 0 40 48" className="h-12 w-10" aria-hidden>
                <path d="M4 2h22l10 10v32a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Z" fill="#fff" stroke="#b9c0e0" strokeWidth="1.5" />
                <path d="M26 2v10h10" fill="#dce0f0" />
                <rect x="0" y="26" width="30" height="12" rx="3" fill="#e05a5a" />
                <text x="15" y="35" textAnchor="middle" fontSize="8" fontWeight="700" fill="#fff" fontFamily="Poppins, sans-serif">
                  PDF
                </text>
              </svg>
              <span className="line-clamp-2 text-[11px] leading-tight break-all text-ink-600">{file.name}</span>
            </div>
          )}
        </div>
        <span className="py-1 text-center text-[10px] text-ink-500">{fileSize(file.size)}</span>
      </div>
      <button
        type="button"
        onClick={onRemove}
        className="absolute -top-2 -right-2 z-[2] flex size-8 items-center justify-center rounded-full bg-night-950 text-white shadow-lg ring-2 ring-white/15 transition-transform hover:scale-110 hover:text-rose-300"
        aria-label={`Remove ${file.name}`}
      >
        <X className="size-4" />
      </button>
    </li>
  );
}

/** Photo / PDF picker with camera capture, drag and drop, instant thumbnails and remove buttons. */
export function FileUploader({ files, onChange, max = 10, label = 'Snap or upload the book list', compact }: Props) {
  const inputId = useId();
  const cameraId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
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

  const drag = {
    onDragOver: (e: DragEvent) => {
      e.preventDefault();
      setDragging(true);
    },
    onDragLeave: (e: DragEvent) => {
      if (!e.currentTarget.contains(e.relatedTarget as Node)) setDragging(false);
    },
    onDrop: (e: DragEvent) => {
      e.preventDefault();
      setDragging(false);
      add(e.dataTransfer.files);
    },
  };
  const hasFiles = files.length > 0;

  return (
    <div>
      <div
        {...drag}
        className={cx(
          'snap-zone group relative overflow-hidden rounded-[1.25rem] text-center transition-colors duration-300',
          compact ? 'p-4' : 'px-5 pt-5 pb-6',
          dragging ? 'bg-brand-500/12' : 'bg-white/[0.03] hover:bg-white/[0.05]',
        )}
      >
        <DashedFrame active={dragging || busy} radius={20} />
        {!compact && (
          <div aria-hidden className="pointer-events-none absolute -top-16 left-1/2 size-56 -translate-x-1/2 rounded-full bg-glow-violet/15 blur-3xl" />
        )}
        {!compact && <SnapArt active={dragging} />}
        {!compact && <p className="relative mt-2 font-medium text-white">{dragging ? 'Drop to add the list' : label}</p>}
        {!compact && (
          <p className="relative mt-0.5 text-sm text-ink-300">
            Photos or PDF, up to {siteConfig.maxUploadMb} MB each. <span className="hidden sm:inline">Drag files here or choose them. </span>Large photos are shrunk for you.
          </p>
        )}
        <div className={cx('relative flex flex-wrap justify-center gap-2.5', !compact && 'mt-4')}>
          <label htmlFor={cameraId} className="btn-fx btn-glow inline-flex h-12 cursor-pointer items-center gap-2 rounded-xl px-5 font-medium sm:hidden">
            <Camera className="size-5" aria-hidden /> Take photo
          </label>
          <label htmlFor={inputId} className="btn-fx btn-quiet inline-flex h-12 cursor-pointer items-center gap-2 rounded-xl px-5 font-medium">
            <Upload className="size-5" aria-hidden /> {compact ? 'Choose file' : 'Choose files'}
          </label>
        </div>
        <input ref={cameraRef} id={cameraId} type="file" accept="image/*" capture="environment" className="sr-only" onChange={(e) => add(e.target.files)} />
        <input ref={inputRef} id={inputId} type="file" accept={ACCEPT} multiple={!compact} className="sr-only" onChange={(e) => add(e.target.files)} />
        {busy && (
          <p className="relative mt-3 inline-flex items-center gap-2 text-sm text-ink-200">
            <Loader2 className="size-4 animate-spin" aria-hidden /> Preparing photos…
          </p>
        )}
      </div>
      {errors.length > 0 && (
        <ul className="mt-2 space-y-1 text-sm text-rose-300" role="alert">
          {errors.map((e) => (
            <li key={e}>{e}</li>
          ))}
        </ul>
      )}
      {hasFiles && (
        <>
          <p className="mt-4 flex items-center gap-2 text-sm font-medium text-emerald-300">
            <CheckCircle2 className="size-4" aria-hidden /> {files.length} {files.length === 1 ? 'file' : 'files'} added
          </p>
          <ul className="mt-4 grid grid-cols-3 gap-x-4 gap-y-5 sm:grid-cols-4">
            {files.map((f, i) => (
              <Thumb key={`${f.name}-${f.size}-${i}`} file={f} index={i} onRemove={() => onChange(files.filter((_, k) => k !== i))} />
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
