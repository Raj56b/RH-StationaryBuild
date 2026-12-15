import { AlertCircle, CheckCircle2, Info, Loader2 } from 'lucide-react';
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
  primary: 'bg-ink-800 text-white hover:bg-ink-700 active:bg-ink-900 shadow-[0_1px_0_0_rgb(255_255_255/0.12)_inset]',
  secondary: 'bg-white text-ink-800 ring-1 ring-inset ring-ink-200 hover:bg-ink-50 active:bg-ink-100',
  ghost: 'text-ink-700 hover:bg-ink-100/70 active:bg-ink-100',
  danger: 'bg-white text-rose-700 ring-1 ring-inset ring-rose-200 hover:bg-rose-50',
  whatsapp: 'bg-[#1f9d55] text-white hover:bg-[#188548] active:bg-[#14713d]',
  kraft: 'bg-kraft-400 text-white hover:bg-kraft-500 active:bg-kraft-600',
};

const sizeClass: Record<Size, string> = {
  sm: 'h-9 px-3 text-sm gap-1.5 rounded-lg',
  md: 'h-11 px-4 text-[0.98rem] gap-2 rounded-xl',
  lg: 'h-14 px-6 text-lg gap-2.5 rounded-xl',
};

export function buttonClass(variant: Variant = 'primary', size: Size = 'md', extra?: string) {
  return cx(
    'inline-flex items-center justify-center font-bold whitespace-nowrap transition-colors disabled:opacity-50 disabled:pointer-events-none select-none',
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
  'block w-full rounded-lg border-0 bg-white px-3.5 py-2.5 text-ink-900 ring-1 ring-inset ring-ink-200 placeholder:text-ink-300 focus:ring-2 focus:ring-brand-500 focus:outline-none disabled:bg-paper disabled:text-ink-400 text-base';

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
      <label htmlFor={id} className="mb-1.5 flex items-baseline justify-between gap-2 text-[0.95rem] font-bold text-ink-800">
        <span>{label}</span>
        {optional && <span className="text-sm font-normal text-ink-400">Optional</span>}
      </label>
      {children}
      {error ? (
        <p className="mt-1.5 text-sm text-rose-700" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="mt-1.5 text-sm text-ink-400">{hint}</p>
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
        className={cx(controlClass, error && 'ring-rose-400', className)}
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
        <span className="block text-[0.95rem] font-bold text-ink-800">{label}</span>
        {description && <span className="block text-sm text-ink-400">{description}</span>}
      </span>
      <span
        className={cx(
          'relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors',
          checked ? 'bg-[#1f9d55]' : 'bg-ink-200',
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
        'inline-flex min-h-10 items-center gap-1.5 rounded-full px-4 py-2 text-[0.95rem] font-bold transition-colors',
        active ? 'bg-ink-800 text-white' : 'bg-white text-ink-700 ring-1 ring-inset ring-ink-200 hover:ring-ink-300',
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
              active ? 'bg-brand-50 ring-2 ring-brand-600' : 'bg-white ring-1 ring-ink-200 hover:ring-ink-300',
            )}
          >
            <span
              className={cx(
                'mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full ring-2',
                active ? 'bg-brand-600 ring-brand-600' : 'ring-ink-200',
              )}
            >
              {active && <span className="size-2 rounded-full bg-white" />}
            </span>
            <span className="min-w-0">
              <span className="flex items-center gap-2 font-bold text-ink-800">
                {opt.icon}
                {opt.label}
              </span>
              {opt.description && <span className="mt-0.5 block text-sm text-ink-500">{opt.description}</span>}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/* ── Surfaces & feedback ─────────────────────────────────── */

export function Panel({ children, className, as: Tag = 'section' }: { children: ReactNode; className?: string; as?: 'section' | 'div' | 'article' }) {
  return <Tag className={cx('rounded-2xl bg-white p-5 ring-1 ring-ink-100 sm:p-6', className)}>{children}</Tag>;
}

const toneClass: Record<StatusTone, string> = {
  amber: 'bg-amber-100 text-amber-900',
  indigo: 'bg-brand-100 text-brand-700',
  sky: 'bg-sky-100 text-sky-900',
  emerald: 'bg-emerald-100 text-emerald-900',
  slate: 'bg-ink-100 text-ink-700',
  rose: 'bg-rose-100 text-rose-800',
};

export function Badge({ tone = 'slate', children, className }: { tone?: StatusTone; children: ReactNode; className?: string }) {
  return (
    <span className={cx('inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-sm font-bold whitespace-nowrap', toneClass[tone], className)}>
      {children}
    </span>
  );
}

export function Alert({ tone = 'info', title, children, className }: { tone?: 'info' | 'error' | 'success' | 'warn'; title?: ReactNode; children?: ReactNode; className?: string }) {
  const styles = {
    info: ['bg-brand-50 text-ink-800 ring-brand-100', Info, 'text-brand-600'],
    error: ['bg-rose-50 text-rose-900 ring-rose-200', AlertCircle, 'text-rose-600'],
    success: ['bg-emerald-50 text-emerald-900 ring-emerald-200', CheckCircle2, 'text-emerald-600'],
    warn: ['bg-amber-50 text-amber-950 ring-amber-200', AlertCircle, 'text-amber-600'],
  } as const;
  const [cls, Icon, iconCls] = styles[tone];
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className={cx('flex gap-3 rounded-xl p-4 ring-1', cls, className)}>
      <Icon className={cx('mt-0.5 size-5 shrink-0', iconCls)} aria-hidden />
      <div className="min-w-0 text-[0.95rem]">
        {title && <p className="font-bold">{title}</p>}
        {children && <div className={title ? 'mt-0.5' : undefined}>{children}</div>}
      </div>
    </div>
  );
}

export function Spinner({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-3 py-16 text-ink-400" role="status">
      <Loader2 className="size-5 animate-spin" aria-hidden />
      <span>{label}</span>
    </div>
  );
}

export function PageHeader({ title, subtitle, actions }: { title: ReactNode; subtitle?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-3xl font-extrabold sm:text-4xl">{title}</h1>
        {subtitle && <p className="mt-1.5 max-w-prose text-ink-500">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function EmptyState({ icon, title, children, action }: { icon?: ReactNode; title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border-2 border-dashed border-ink-200 px-6 py-12 text-center">
      {icon && <div className="mb-3 text-ink-300">{icon}</div>}
      <h2 className="text-xl font-bold">{title}</h2>
      {children && <p className="mt-1 max-w-sm text-ink-500">{children}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

/** Label/value row used in summaries. */
export function Detail({ label, children }: { label: ReactNode; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[7.5rem_1fr] gap-3 py-1.5 text-[0.95rem] sm:grid-cols-[9rem_1fr]">
      <dt className="text-ink-400">{label}</dt>
      <dd className="min-w-0 break-words text-ink-800">{children}</dd>
    </div>
  );
}
