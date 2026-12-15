import { useEffect, type ReactNode } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { NEXT_PATH_KEY, useAuth } from '../context/AuthContext';
import { isSupabaseConfigured, safeNextPath } from '../lib/supabase';
import { Alert, Spinner } from './ui';

export function RequireAuth({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (!isSupabaseConfigured)
    return (
      <div className="mx-auto max-w-xl px-4 py-12">
        <Alert tone="warn" title="Sign-in is switched off in preview mode">
          Connect Supabase to see orders and profiles.
        </Alert>
      </div>
    );
  if (loading) return <Spinner />;
  if (!user) return <Navigate to={`/login?next=${encodeURIComponent(location.pathname + location.search)}`} replace />;
  return <>{children}</>;
}

export function RequireAdmin({ children }: { children: ReactNode }) {
  const { isAdmin, loading, profileLoading } = useAuth();
  return (
    <RequireAuth>
      {loading || profileLoading ? (
        <Spinner />
      ) : isAdmin ? (
        children
      ) : (
        <div className="mx-auto max-w-xl px-4 py-12">
          <Alert tone="error" title="This area is for staff only">
            Your account is not an admin. Ask the owner to run the promote command in SETUP_AND_DEPLOY.md.
          </Alert>
        </div>
      )}
    </RequireAuth>
  );
}

/** Sends people to the right page after Google sign-in or a password-reset link. */
export function AuthRedirects() {
  const { user, recovering } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (recovering && location.pathname !== '/reset-password') navigate('/reset-password', { replace: true });
  }, [recovering, location.pathname, navigate]);

  useEffect(() => {
    if (!user) return;
    const stored = localStorage.getItem(NEXT_PATH_KEY);
    const next = stored ? safeNextPath(stored) : null;
    if (next) {
      localStorage.removeItem(NEXT_PATH_KEY);
      if (next !== location.pathname) navigate(next, { replace: true });
    }
  }, [user, navigate, location.pathname]);

  return null;
}
