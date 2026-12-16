import { useEffect, useState, type ReactElement } from 'react';
import { useAuth } from '../context/AuthContext';
import { enabledProviders, friendlyError, isSupabaseConfigured, type OAuthProvider } from '../lib/supabase';
import { cx } from './ui';

function GoogleG() {
  return (
    <svg viewBox="0 0 48 48" className="size-5" aria-hidden>
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}

function MicrosoftLogo() {
  return (
    <svg viewBox="0 0 21 21" className="size-[1.15rem]" aria-hidden>
      <rect x="1" y="1" width="9" height="9" fill="#F25022" />
      <rect x="11" y="1" width="9" height="9" fill="#7FBA00" />
      <rect x="1" y="11" width="9" height="9" fill="#00A4EF" />
      <rect x="11" y="11" width="9" height="9" fill="#FFB900" />
    </svg>
  );
}

const PROVIDERS: Record<OAuthProvider, { name: string; logo: () => ReactElement }> = {
  google: { name: 'Google', logo: GoogleG },
  azure: { name: 'Microsoft', logo: MicrosoftLogo },
};

/**
 * Which buttons to show. In preview mode both show (disabled) so the layout can be checked.
 * Once connected, a button shows only if its sign-in is switched on in Supabase; if the
 * settings can't be read, Google stays (it always has) and Microsoft waits.
 */
export function useSocialProviders(): OAuthProvider[] {
  const [ext, setExt] = useState<Partial<Record<OAuthProvider, boolean>> | null | undefined>(undefined);
  useEffect(() => {
    let live = true;
    enabledProviders().then((e) => {
      if (live) setExt(e);
    });
    return () => {
      live = false;
    };
  }, []);
  if (!isSupabaseConfigured) return ['google', 'azure'];
  const list: OAuthProvider[] = [];
  if (ext === undefined || ext === null ? true : ext.google) list.push('google');
  if (ext?.azure) list.push('azure');
  return list;
}

export function SocialButton({ provider, nextPath, className, onError }: { provider: OAuthProvider; nextPath?: string; className?: string; onError?: (msg: string) => void }) {
  const { signInWithProvider } = useAuth();
  const [busy, setBusy] = useState(false);
  const { name, logo: Logo } = PROVIDERS[provider];
  return (
    <button
      type="button"
      disabled={busy || !isSupabaseConfigured}
      onClick={async () => {
        setBusy(true);
        try {
          await signInWithProvider(provider, nextPath);
        } catch (e) {
          onError?.(friendlyError(e));
          setBusy(false);
        }
      }}
      className={cx(
        'btn-fx btn-quiet inline-flex h-12 w-full shrink-0 items-center justify-center gap-3 rounded-xl px-5 font-medium whitespace-nowrap disabled:opacity-60',
        className,
      )}
    >
      <Logo />
      {busy ? `Opening ${name}…` : `Continue with ${name}`}
    </button>
  );
}

/** The provider buttons, side by side from `sm` up when there are two (unless `stack`). Renders nothing when none are on. */
export function SocialSignIn({
  providers,
  nextPath,
  onError,
  className,
  stack,
}: {
  providers: OAuthProvider[];
  stack?: boolean;
  nextPath?: string;
  onError?: (msg: string) => void;
  className?: string;
}) {
  if (!providers.length) return null;
  return (
    <div className={cx('grid gap-3', providers.length > 1 && !stack && 'sm:grid-cols-2', className)}>
      {providers.map((p) => (
        <SocialButton key={p} provider={p} nextPath={nextPath} onError={onError} />
      ))}
    </div>
  );
}

/** "Google or Microsoft", for sentences. */
export function providerNames(providers: OAuthProvider[]) {
  return providers.map((p) => PROVIDERS[p].name).join(' or ');
}
