import { useEffect, useId, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { cx } from './ui';

/** Who is signed in, in words a parent recognises: their name, email and how they signed in. */
export function useAccount() {
  const { user, profile } = useAuth();
  if (!user) return null;
  const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
  const str = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : '');
  const email = profile?.email || user.email || str(meta.email);
  const name = str(profile?.full_name) || str(meta.full_name) || str(meta.name) || email.split('@')[0] || 'Your account';
  const words = name.split(/\s+/).filter(Boolean);
  const initials = ((words[0]?.[0] ?? '') + (words.length > 1 ? words[words.length - 1][0] : '')).toUpperCase() || '?';
  const provider = String(user.app_metadata?.provider ?? 'email');
  const via = provider === 'google' ? 'Google' : provider === 'azure' ? 'Microsoft' : 'email and password';
  const avatarUrl = str(meta.avatar_url) || str(meta.picture);
  return { name, firstName: words[0] ?? name, email, initials, via, avatarUrl };
}

export function Avatar({ size = 'md', className }: { size?: 'sm' | 'md' | 'lg'; className?: string }) {
  const account = useAccount();
  const [broken, setBroken] = useState(false);
  if (!account) return null;
  const box = size === 'lg' ? 'size-12 text-base' : size === 'sm' ? 'size-8 text-xs' : 'size-9 text-sm';
  return (
    <span
      aria-hidden
      className={cx(
        'relative flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-glow-violet to-brand-500 font-semibold text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.35),0_0_14px_-4px_rgb(166_108_245/0.8)]',
        box,
        className,
      )}
    >
      {account.avatarUrl && !broken ? (
        <img src={account.avatarUrl} alt="" referrerPolicy="no-referrer" className="size-full object-cover" onError={() => setBroken(true)} />
      ) : (
        account.initials
      )}
    </span>
  );
}

/** Name, email and sign-in method: the top of the account panel and of the phone menu. */
export function AccountSummary({ className }: { className?: string }) {
  const account = useAccount();
  if (!account) return null;
  return (
    <div className={cx('flex items-center gap-3', className)}>
      <Avatar size="lg" />
      <div className="min-w-0">
        <p className="truncate font-medium text-white">{account.name}</p>
        {account.email && <p className="text-sm [overflow-wrap:anywhere] text-ink-200">{account.email}</p>}
        <p className="text-xs text-ink-300">Signed in with {account.via}</p>
      </div>
    </div>
  );
}

/** Desktop header, right before Sign out: avatar + first name; tap to see the full name, email and sign-in method. */
export function AccountChip() {
  const account = useAccount();
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const panelId = useId();
  const { pathname } = useLocation();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  if (!account) return null;
  return (
    <div ref={wrap} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={`Signed in as ${account.name}${account.email ? `, ${account.email}` : ''}`}
        title={account.email || account.name}
        onClick={() => setOpen((o) => !o)}
        className={cx(
          'inline-flex h-10 max-w-[10rem] items-center gap-2 rounded-full py-1 pr-3.5 pl-1 text-white ring-1 transition-colors',
          open ? 'bg-white/10 ring-white/20' : 'ring-white/10 hover:bg-white/6 hover:ring-white/20',
        )}
      >
        <Avatar size="sm" />
        <span className="truncate font-medium">{account.firstName}</span>
      </button>

      {open && (
        <div id={panelId} className="account-pop card absolute top-full right-0 z-50 mt-2 w-80 shadow-2xl shadow-black/50">
          <AccountSummary className="p-4" />
        </div>
      )}
    </div>
  );
}
