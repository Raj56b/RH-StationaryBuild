import { Mail } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { BrandMark } from '../components/Brand';
import { SocialSignIn, useSocialProviders } from '../components/SocialSignIn';
import { Alert, Button, Input } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { takeAuthRedirectError } from '../lib/authRedirectError';
import { authRedirectUrl, friendlyError, isSupabaseConfigured, safeNextPath, supabase } from '../lib/supabase';

type Mode = 'signin' | 'signup' | 'forgot';

export default function Login() {
  const [params] = useSearchParams();
  const next = safeNextPath(params.get('next'));
  const navigate = useNavigate();
  const { user } = useAuth();

  const [mode, setMode] = useState<Mode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  // A refused Google / Microsoft sign-in lands here with its reason (see lib/authRedirectError).
  const [error, setError] = useState(() => {
    const redirectError = takeAuthRedirectError();
    return redirectError ? friendlyError(new Error(redirectError)) : '';
  });
  const [notice, setNotice] = useState('');
  const providers = useSocialProviders();

  useEffect(() => {
    if (user) navigate(next, { replace: true });
  }, [user, next, navigate]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setNotice('');
    setBusy(true);
    try {
      if (mode === 'signin') {
        const { error: err } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (err) throw err;
      } else if (mode === 'signup') {
        const { data, error: err } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { emailRedirectTo: authRedirectUrl() },
        });
        if (err) throw err;
        if (!data.session) setNotice('Check your inbox and tap the link to confirm your email, then sign in.');
      } else {
        const { error: err } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: authRedirectUrl() });
        if (err) throw err;
        setNotice('If that email has an account, a reset link is on its way. Open it on this device.');
      }
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setBusy(false);
    }
  }

  const titles: Record<Mode, string> = {
    signin: 'Sign in to see your orders',
    signup: 'Create an account',
    forgot: 'Reset your password',
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <BrandMark className="size-12" />
      <h1 className="mt-4 text-3xl font-semibold">{titles[mode]}</h1>
      {mode !== 'forgot' && (
        <p className="mt-2 text-ink-200">
          New here? You don’t need an account to order.{' '}
          <Link to="/order/new" className="font-medium text-brand-300 underline-offset-2 hover:underline">
            Start an order
          </Link>{' '}
          and we’ll set one up at the end.
        </p>
      )}

      {!isSupabaseConfigured && <Alert tone="warn" className="mt-6">Sign-in is switched off in preview mode.</Alert>}

      <div className="mt-8 rounded-2xl bg-night-850 p-6 ring-1 ring-white/8">
        {mode !== 'forgot' && providers.length > 0 && (
          <>
            <SocialSignIn providers={providers} nextPath={next} onError={setError} stack />
            {providers.includes('azure') && <p className="mt-3 text-center text-sm text-ink-300">Microsoft works with Outlook, Hotmail and Live email addresses.</p>}
            <div className="my-6 flex items-center gap-3 text-sm text-ink-300">
              <span className="h-px flex-1 bg-white/8" />
              or with email
              <span className="h-px flex-1 bg-white/8" />
            </div>
          </>
        )}

        <form onSubmit={submit} className="space-y-6">
          <Input label="Email" type="email" autoComplete="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          {mode !== 'forgot' && (
            <Input
              label="Password"
              type="password"
              autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={6}
              required
              hint={mode === 'signup' ? 'At least 6 characters.' : undefined}
            />
          )}
          {error && <Alert tone="error">{error}</Alert>}
          {notice && <Alert tone="success">{notice}</Alert>}
          <Button type="submit" className="w-full" loading={busy} disabled={!isSupabaseConfigured} icon={mode === 'forgot' ? <Mail className="size-4" aria-hidden /> : undefined}>
            {mode === 'signin' ? 'Sign in' : mode === 'signup' ? 'Create account' : 'Send reset link'}
          </Button>
        </form>

        <div className="mt-6 flex flex-wrap justify-between gap-2 text-[0.95rem]">
          {mode === 'signin' ? (
            <>
              <button type="button" className="font-medium text-brand-300 hover:underline" onClick={() => setMode('forgot')}>
                Forgot password?
              </button>
              <button type="button" className="font-medium text-brand-300 hover:underline" onClick={() => setMode('signup')}>
                Create an account
              </button>
            </>
          ) : (
            <button type="button" className="font-medium text-brand-300 hover:underline" onClick={() => setMode('signin')}>
              Back to sign in
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
