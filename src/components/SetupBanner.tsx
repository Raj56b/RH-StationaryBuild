import { isSupabaseConfigured } from '../lib/supabase';

export function SetupBanner() {
  if (isSupabaseConfigured) return null;
  return (
    <div className="no-print bg-amber-100 px-4 py-2.5 text-center text-sm text-amber-950">
      <strong>Preview mode.</strong> Supabase is not connected, so sign-in and orders are switched off. Copy{' '}
      <code className="rounded bg-amber-200/70 px-1">.env.example</code> to <code className="rounded bg-amber-200/70 px-1">.env</code> and add your
      keys (see SETUP_AND_DEPLOY.md).
    </div>
  );
}
