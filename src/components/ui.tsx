import { AlertCircle, CheckCircle2, Info, Loader2 } from 'lucide-react';
import { BookSpinner } from './Motion';
import {
  forwardRef,
  useId,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react';
import { Link, type LinkProps } from 'react-router-dom';
import type { StatusTone } from '../lib/status';

export function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(' ');
}

/* ── Buttons ─────────────────────────────────────────────── */

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'whatsapp' | 'kraft';
type Size = 'sm' | 'md' | 'lg';

const variantClass: Record<Variant, string> = {
  primary: 'btn-glow',
  secondary: 'btn-quiet',
  ghost: 'text-ink-100 hover:bg-white/8 hover:text-white',
  danger: 'bg-rose-500/5 text-rose-300 ring-1 ring-inset ring-rose-400/30 hover:bg-rose-500/15',
  whatsapp: 'bg-[#1f9d55] text-white hover:bg-[#22ad5e] shadow-[0_10px_30px_-12px_rgb(31_157_85/0.7)]',
  kraft: 'bg-kraft-400 text-night-950 hover:bg-kraft-300 shadow-[0_10px_30px_-12px_rgb(181_135_90/0.7)]',
};

const sizeClass: Record<Size, string> = {
  sm: 'h-9 px-3.5 text-sm gap-1.5 rounded-lg',
  md: 'h-11 px-5 text-[0.95rem] gap-2 rounded-xl',
  lg: 'h-14 px-7 text-[1.05rem] gap-2.5 rounded-2xl',
};

export function buttonClass(variant: Variant = 'primary', size: Size = 'md', extra?: string) {
  return cx(
    'btn-fx inline-flex items-center justify-center font-medium whitespace-nowrap disabled:opacity-50 disabled:pointer-events-none select-none',
    variantClass[variant],
    sizeClass[size],
    extra,
  );
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  icon?: ReactNode;
}

export function Button({ variant = 'primary', size = 'md', loading, icon, className, children, disabled, ...rest }: ButtonProps) {
  return (
    <button type="button" className={buttonClass(variant, size, className)} disabled={disabled || loading} {...rest}>
      {loading ? <Loader2 className="size-4 animate-spin" aria-hidden /> : icon}
      {children}
    </button>
  );
}

export function ButtonLink({ variant = 'primary', size = 'md', className, ...rest }: LinkProps & { variant?: Variant; size?: Size }) {
  return <Link className={buttonClass(variant, size, className)} {...rest} />;
}

/* ── Form fields ─────────────────────────────────────────── */

const controlClass =
  'block w-full rounded-xl border-0 bg-white/[0.04] px-3.5 py-2.5 text-white ring-1 ring-inset ring-white/12 placeholder:text-ink-400 transition-shadow hover:ring-white/20 focus:bg-white/[0.06] focus:ring-2 focus:ring-brand-400 focus:outline-none disabled:bg-night-900 disabled:text-ink-300 text-base';

interface FieldShellProps {
  label: ReactNode;
  hint?: ReactNode;
  error?: string;
  optional?: boolean;
  id: string;
  children: ReactNode;
  className?: string;
}

function FieldShell({ label, hint, error, optional, id, children, className }: FieldShellProps) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 flex items-baseline justify-between gap-2 text-[0.95rem] font-medium text-white">
        <span>{label}</span>
        {optional && <span className="text-sm font-normal text-ink-300">Optional</span>}
      </label>
      {children}
      {error ? (
        <p className="mt-1.5 text-sm text-rose-300" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="mt-1.5 text-sm text-ink-300">{hint}</p>
      ) : null}
    </div>
  );
}

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label: ReactNode;
  hint?: ReactNode;
  error?: string;
  optional?: boolean;
  wrapClassName?: string;
};

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, hint, error, optional, wrapClassName, className, id, ...rest },
  ref,
) {
  const auto = useId();
  const fid = id ?? auto;
  return (
    <FieldShell label={label} hint={hint} error={error} optional={optional} id={fid} className={wrapClassName}>
      <input
        ref={ref}
        id={fid}
        aria-invalid={Boolean(error) || undefined}
        className={cx(controlClass, error && 'ring-rose-400/60', className)}
        {...rest}
      />
    </FieldShell>
  );
});

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: ReactNode;
  hint?: ReactNode;
  error?: string;
  optional?: boolean;
  wrapClassName?: string;
};

export function Textarea({ label, hint, error, optional, wrapClassName, className, id, ...rest }: TextareaProps) {
  const auto = useId();
  const fid = id ?? auto;
  return (
    <FieldShell label={label} hint={hint} error={error} optional={optional} id={fid} className={wrapClassName}>
      <textarea id={fid} rows={3} className={cx(controlClass, 'resize-y', className)} {...rest} />
    </FieldShell>
  );
}

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label: ReactNode;
  hint?: ReactNode;
  wrapClassName?: string;
};

export function Select({ label, hint, wrapClassName, className, id, children, ...rest }: SelectProps) {
  const auto = useId();
  const fid = id ?? auto;
  return (
    <FieldShell label={label} hint={hint} id={fid} className={wrapClassName}>
      <select id={fid} className={cx(controlClass, 'pr-9', className)} {...rest}>
        {children}
      </select>
    </FieldShell>
  );
}

/** Large tappable switch row. */
export function Toggle({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: ReactNode;
  description?: ReactNode;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-4 rounded-lg py-1 text-left"
    >
      <span>
        <span className="block text-[0.95rem] font-medium text-white">{label}</span>
        {description && <span className="block text-sm text-ink-300">{description}</span>}
      </span>
      <span
        className={cx(
          'relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors',
          checked ? 'bg-[#1f9d55]' : 'bg-white/12',
        )}
      >
        <span className={cx('inline-block size-5 rounded-full bg-white shadow transition-transform', checked ? 'translate-x-6' : 'translate-x-1')} />
      </span>
    </button>
  );
}

/** Pill that toggles on tap (stationery add-ons, filters). */
export function Pill({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cx(
        'inline-flex min-h-10 items-center gap-1.5 rounded-full px-4 py-2 text-[0.95rem] font-medium transition-colors',
        active ? 'bg-brand-500/20 text-white ring-1 ring-inset ring-brand-300/70 shadow-[0_0_20px_-6px_rgb(125_140_240/0.7)]' : 'bg-white/[0.03] text-ink-100 ring-1 ring-inset ring-white/12 hover:ring-white/25',
      )}
    >
      {active && <CheckCircle2 className="size-4" aria-hidden />}
      {children}
    </button>
  );
}

/** Two-or-more option segmented choice with descriptions. */
export function ChoiceGroup<T extends string>({
  value,
  onChange,
  options,
  name,
  columns = 2,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: ReactNode; description?: ReactNode; icon?: ReactNode }[];
  name: string;
  columns?: 1 | 2 | 3;
}) {
  return (
    <div role="radiogroup" aria-label={name} className={cx('grid gap-2.5', columns === 2 && 'sm:grid-cols-2', columns === 3 && 'sm:grid-cols-3')}>
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(opt.value)}
            className={cx(
              'flex items-start gap-3 rounded-xl p-3.5 text-left transition-colors',
              active ? 'bg-brand-500/10 ring-2 ring-brand-400 shadow-[0_0_28px_-10px_rgb(125_140_240/0.8)]' : 'bg-white/[0.03] ring-1 ring-white/12 hover:ring-white/25',
            )}
          >
            <span
              className={cx(
                'mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full ring-2',
                active ? 'bg-brand-600 ring-brand-400' : 'ring-white/12',
              )}
            >
              {active && <span className="size-2 rounded-full bg-night-850" />}
            </span>
            <span className="min-w-0">
              <span className="flex items-center gap-2 font-medium text-white">
                {opt.icon}
                {opt.label}
              </span>
              {opt.description && <span className="mt-0.5 block text-sm text-ink-200">{opt.description}</span>}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/* ── Surfaces & feedback ─────────────────────────────────── */

export function Panel({ children, className, as: Tag = 'section' }: { children: ReactNode; className?: string; as?: 'section' | 'div' | 'article' }) {
  return <Tag className={cx('card p-5 sm:p-6', className)}>{children}</Tag>;
}

const toneClass: Record<StatusTone, string> = {
  amber: 'bg-amber-400/15 text-amber-100',
  indigo: 'bg-brand-500/20 text-brand-200',
  sky: 'bg-sky-400/15 text-sky-100',
  emerald: 'bg-emerald-400/15 text-emerald-100',
  slate: 'bg-white/8 text-ink-100',
  rose: 'bg-rose-500/15 text-rose-100',
};

export function Badge({ tone = 'slate', children, className }: { tone?: StatusTone; children: ReactNode; className?: string }) {
  return (
    <span className={cx('inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-sm font-medium whitespace-nowrap', toneClass[tone], className)}>
      {children}
    </span>
  );
}

export function Alert({ tone = 'info', title, children, className }: { tone?: 'info' | 'error' | 'success' | 'warn'; title?: ReactNode; children?: ReactNode; className?: string }) {
  const styles = {
    info: ['bg-brand-500/10 text-white ring-brand-400/25', Info, 'text-brand-300'],
    error: ['bg-rose-500/10 text-rose-100 ring-rose-400/30', AlertCircle, 'text-rose-300'],
    success: ['bg-emerald-400/10 text-emerald-100 ring-emerald-400/30', CheckCircle2, 'text-emerald-400'],
    warn: ['bg-amber-400/10 text-amber-100 ring-amber-400/30', AlertCircle, 'text-amber-300'],
  } as const;
  const [cls, Icon, iconCls] = styles[tone];
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className={cx('flex gap-3 rounded-xl p-4 ring-1', cls, className)}>
      <Icon className={cx('mt-0.5 size-5 shrink-0', iconCls)} aria-hidden />
      <div className="min-w-0 text-[0.95rem]">
        {title && <p className="font-medium">{title}</p>}
        {children && <div className={title ? 'mt-0.5' : undefined}>{children}</div>}
      </div>
    </div>
  );
}

export function Spinner({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-20 text-sm text-ink-300" role="status">
      <BookSpinner />
      <span>{label}</span>
    </div>
  );
}

export function PageHeader({ title, subtitle, actions }: { title: ReactNode; subtitle?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-3xl font-semibold sm:text-4xl">{title}</h1>
        {subtitle && <p className="mt-1.5 max-w-prose text-ink-200">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function EmptyState({ icon, title, children, action }: { icon?: ReactNode; title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border-2 border-dashed border-white/12 px-6 py-12 text-center">
      {icon && <div className="mb-3 text-ink-400">{icon}</div>}
      <h2 className="text-xl font-medium">{title}</h2>
      {children && <p className="mt-1 max-w-sm text-ink-200">{children}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

/** Label/value row used in summaries. */
export function Detail({ label, children }: { label: ReactNode; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[7rem_1fr] gap-3 py-1.5 text-[0.95rem]">
      <dt className="text-ink-300">{label}</dt>
      <dd className="min-w-0 break-words text-white">{children}</dd>
    </div>
  );
}
