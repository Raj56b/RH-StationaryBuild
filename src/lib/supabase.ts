import { createClient } from '@supabase/supabase-js';

// Accept the project URL even if it was pasted with a path (e.g. the Data API URL ending in /rest/v1/).
const rawUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim();
const url = rawUrl ? rawUrl.replace(/\/(rest|auth)\/v1\/?.*$/i, '').replace(/\/+$/, '') : undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

/** False when `.env` is missing — the UI renders in preview mode instead of crashing. */
export const isSupabaseConfigured = Boolean(url && anonKey && !url.includes('your-project-ref'));

export const STORAGE_BUCKET = 'order-uploads';

/**
 * PKCE flow is required with HashRouter: the OAuth / email links come back as
 * `?code=...` in the query string instead of `#access_token=...`, which would
 * clash with the router's `#/route`.
 */
export const supabase = createClient(
  isSupabaseConfigured ? url! : 'https://preview-mode.invalid',
  isSupabaseConfigured ? anonKey! : 'preview-mode-key',
  {
    auth: {
      flowType: 'pkce',
      persistSession: true,
      autoRefreshToken: isSupabaseConfigured,
      detectSessionInUrl: isSupabaseConfigured,
    },
  },
);

export class NotConfiguredError extends Error {
  constructor() {
    super('Supabase is not connected yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file (see SETUP_AND_DEPLOY.md).');
  }
}

export function assertConfigured() {
  if (!isSupabaseConfigured) throw new NotConfiguredError();
}

/** Social sign-ins the site offers. Supabase calls Microsoft "azure". */
export type OAuthProvider = 'google' | 'azure';

let providersPromise: Promise<Partial<Record<OAuthProvider, boolean>> | null> | null = null;

/**
 * Which social sign-ins are switched on in the Supabase dashboard, read once from the
 * public /auth/v1/settings endpoint. Null when it can't be read (preview mode, offline).
 */
export function enabledProviders() {
  if (!isSupabaseConfigured) return Promise.resolve(null);
  providersPromise ??= fetch(`${url}/auth/v1/settings`, { headers: { apikey: anonKey! } })
    .then((r) => (r.ok ? r.json() : null))
    .then((j) => (j && typeof j.external === 'object' ? (j.external as Partial<Record<OAuthProvider, boolean>>) : null))
    .catch(() => null);
  return providersPromise;
}

/** The address Supabase should send people back to after Google / Microsoft / email links (no hash). */
export function authRedirectUrl() {
  return `${window.location.origin}${window.location.pathname}`;
}

/** Turns Supabase / Postgres errors into a sentence a parent can act on. */
export function friendlyError(err: unknown): string {
  const raw = err instanceof Error ? err.message : typeof err === 'object' && err && 'message' in err ? String((err as { message: unknown }).message) : String(err);
  const m = raw.toLowerCase();
  if (m.includes('invalid login credentials')) return 'That email and password do not match. Check them, or reset your password.';
  if (m.includes('user already registered') || m.includes('already been registered')) return 'This email already has an account. Switch to "Sign in" and enter your password.';
  if (m.includes('email not confirmed')) return 'Please confirm your email first. We sent you a link.';
  if (m.includes('password should be at least')) return 'Use a password with at least 6 characters.';
  if (m.includes('provider is not enabled') || m.includes('unsupported provider')) return 'That sign-in option isn’t switched on yet. Use your email and a password instead.';
  if (m.includes('useraudience') || m.includes('not enabled for consumers') || m.includes('unauthorized_client'))
    return `Microsoft sign-in isn’t fully set up yet, so it couldn’t sign you in. Please use Google or your email and a password for now. (Microsoft said: ${raw})`;
  if (m.includes('access_denied') || m.includes('user cancelled') || m.includes('user canceled') || m.includes('declined')) return 'Sign-in was cancelled. Try again, or use your email and a password.';
  if (m.includes('failed to fetch') || m.includes('network')) return 'We could not reach the server. Check your internet connection and try again.';
  if (m.includes('payload too large') || m.includes('maximum allowed size')) return 'That file is too large. Each file must be under 5 MB.';
  if (m.includes('mime type')) return 'That file type is not supported. Upload a photo (JPG, PNG) or a PDF.';
  return raw || 'Something went wrong. Please try again.';
}

/** Only allow in-app paths like "/orders" for post-login redirects (blocks "//evil.com", "/\evil.com"). */
export function safeNextPath(next: string | null | undefined, fallback = '/orders') {
  if (!next || !next.startsWith('/') || next.startsWith('//') || /[\\\s]/.test(next)) return fallback;
  return next;
}
