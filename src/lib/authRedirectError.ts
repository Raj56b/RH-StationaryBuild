const KEY = 'auth_redirect_error';

/**
 * When Google or Microsoft refuses a sign-in, Supabase sends the person back with
 * `#error=…&error_description=…` (sometimes `?error=…`). HashRouter would read that
 * hash as a page name and show 404, so before the router starts we move the message
 * aside and open the sign-in page instead, which shows it.
 */
export function captureAuthRedirectError() {
  const url = new URL(window.location.href);
  const hash = url.hash.replace(/^#/, '');
  let params: URLSearchParams | null = null;
  if (!hash.startsWith('/') && /(^|&)error(_code|_description)?=/.test(hash)) params = new URLSearchParams(hash);
  else if (url.searchParams.has('error')) params = url.searchParams;
  if (!params) return;

  let message = params.get('error_description') || params.get('error') || 'Sign-in failed.';
  try {
    // Microsoft's text arrives encoded twice (%2527 for an apostrophe).
    message = decodeURIComponent(message.replace(/\+/g, ' '));
  } catch {
    /* keep it as it is */
  }
  sessionStorage.setItem(KEY, message);

  for (const k of ['error', 'error_code', 'error_description']) url.searchParams.delete(k);
  url.hash = '#/login';
  window.history.replaceState(null, '', url.toString());
}

/** The message saved by captureAuthRedirectError, once. */
export function takeAuthRedirectError() {
  const message = sessionStorage.getItem(KEY);
  if (message) sessionStorage.removeItem(KEY);
  return message;
}
