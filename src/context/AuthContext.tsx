import type { Session, User } from '@supabase/supabase-js';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { authRedirectUrl, isSupabaseConfigured, supabase, type OAuthProvider } from '../lib/supabase';
import type { Profile } from '../lib/types';

interface AuthState {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  isAdmin: boolean;
  loading: boolean;
  profileLoading: boolean;
  /** True after the user opens a password-reset link. */
  recovering: boolean;
  clearRecovering: () => void;
  refreshProfile: () => Promise<Profile | null>;
  signInWithProvider: (provider: OAuthProvider, nextPath?: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

/** Where to go after a Google or Microsoft redirect lands back on the site. */
export const NEXT_PATH_KEY = 'auth_next_path';

function stripAuthParams() {
  const url = new URL(window.location.href);
  let changed = false;
  for (const key of ['code', 'error', 'error_code', 'error_description']) {
    if (url.searchParams.has(key)) {
      url.searchParams.delete(key);
      changed = true;
    }
  }
  if (changed) window.history.replaceState(null, '', url.toString());
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [recovering, setRecovering] = useState(false);
  const [profileLoading, setProfileLoading] = useState(false);

  const loadProfile = useCallback(async (userId: string | undefined) => {
    if (!userId) {
      setProfile(null);
      return null;
    }
    setProfileLoading(true);
    const { data } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle();
    setProfile((data as Profile) ?? null);
    setProfileLoading(false);
    return (data as Profile) ?? null;
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let alive = true;

    supabase.auth.getSession().then(async ({ data }) => {
      if (!alive) return;
      stripAuthParams();
      setSession(data.session);
      await loadProfile(data.session?.user.id);
      if (alive) setLoading(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((event, next) => {
      setSession(next);
      if (next?.user) setProfileLoading(true);
      if (event === 'PASSWORD_RECOVERY') setRecovering(true);
      // Defer the query so it never runs inside Supabase's auth lock.
      setTimeout(() => {
        if (alive) loadProfile(next?.user.id);
      }, 0);
    });

    return () => {
      alive = false;
      sub.subscription.unsubscribe();
    };
  }, [loadProfile]);

  const value = useMemo<AuthState>(
    () => ({
      session,
      user: session?.user ?? null,
      profile,
      isAdmin: profile?.role === 'admin',
      loading,
      profileLoading,
      recovering,
      clearRecovering: () => setRecovering(false),
      refreshProfile: () => loadProfile(session?.user.id),
      signInWithProvider: async (provider: OAuthProvider, nextPath?: string) => {
        if (nextPath) localStorage.setItem(NEXT_PATH_KEY, nextPath);
        const { error } = await supabase.auth.signInWithOAuth({
          provider,
          // Microsoft only shares the email address when asked for it.
          options: { redirectTo: authRedirectUrl(), ...(provider === 'azure' ? { scopes: 'email' } : {}) },
        });
        if (error) throw error;
      },
      signOut: async () => {
        await supabase.auth.signOut();
        setProfile(null);
      },
    }),
    [session, profile, loading, profileLoading, recovering, loadProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
