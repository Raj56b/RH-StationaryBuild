import { ArrowLeft, Check, KeyRound, Loader2, LogIn } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { SocialSignIn, providerNames, useSocialProviders } from '../../components/SocialSignIn';
import { StepRoute, StepSheet, type StepSheetHandle } from '../../components/StepSheet';
import { Alert, Button, Input } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { emptyChild, emptyDelivery, fetchOrder, newKey, submitOrder, type ChildDraft, type OrderDraft } from '../../lib/orders';
import { prefersReducedMotion } from '../../lib/curtain';
import { authRedirectUrl, friendlyError, isSupabaseConfigured, supabase } from '../../lib/supabase';
import type { DeliveryDetails, SavedChild } from '../../lib/types';
import { firstChildWithError, serializableDraft, validateStep, type Errors, type StepProps } from './shared';
import { StepChildren } from './StepChildren';
import { StepContact } from './StepContact';
import { StepCovers } from './StepCovers';
import { StepReview } from './StepReview';

const DRAFT_KEY = 'order_draft_v1';

const STEPS = [
  { n: 1, title: 'Contact & delivery', short: 'Contact' },
  { n: 2, title: 'Children & book lists', short: 'Book lists' },
  { n: 3, title: 'Cover style', short: 'Covers' },
  { n: 4, title: 'Review & place order', short: 'Review' },
];

function initialDraft(): OrderDraft {
  try {
    const raw = sessionStorage.getItem(DRAFT_KEY);
    if (raw) {
      const saved = JSON.parse(raw) as OrderDraft;
      if (saved?.delivery && Array.isArray(saved.children) && saved.children.length) {
        return { ...saved, delivery: { ...emptyDelivery(), ...saved.delivery }, children: saved.children.map((c) => emptyChild({ ...c, files: [] })) };
      }
    }
  } catch {
    /* ignore a corrupt draft */
  }
  return { delivery: emptyDelivery(), needed_by_date: '', payment_method: 'cod', children: [emptyChild()] };
}

export default function OrderWizard() {
  const { user, profile, loading } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const reorderId = params.get('reorder');

  const [step, setStep] = useState(1);
  const [draft, setDraftState] = useState<OrderDraft>(initialDraft);
  const [errors, setErrors] = useState<Errors>({});
  const [activeChild, setActiveChild] = useState(0);
  const [savedChildren, setSavedChildren] = useState<SavedChild[]>([]);
  const [reorderNote, setReorderNote] = useState('');
  const topRef = useRef<HTMLDivElement>(null);

  // The step on screen trails `step` while the page-turn sheet covers the panel.
  const [shownStep, setShownStep] = useState(1);
  const [turnDir, setTurnDir] = useState<1 | -1>(1);
  const sheet = useRef<StepSheetHandle>(null);
  const turning = useRef(false);
  const latestStep = useRef(step);
  latestStep.current = step;
  useEffect(() => {
    if (step === shownStep || turning.current) return;
    const dir = step > shownStep ? 1 : -1;
    setTurnDir(dir);
    const s = sheet.current;
    if (!s || prefersReducedMotion()) {
      setShownStep(step);
      return;
    }
    turning.current = true;
    s.cover(dir, { n: step, title: STEPS[step - 1].title }).then(() => {
      const swapped = latestStep.current;
      setShownStep(swapped);
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          s.reveal().then(() => {
            turning.current = false;
            if (latestStep.current !== swapped) setShownStep(latestStep.current);
          });
        }),
      );
    });
  }, [step, shownStep]);

  // Inline account box
  const [authMode, setAuthMode] = useState<'signup' | 'signin'>('signup');
  const [password, setPassword] = useState('');
  const [awaitingConfirm, setAwaitingConfirm] = useState(false);
  const providers = useSocialProviders();

  const [submitting, setSubmitting] = useState(false);
  const [progress, setProgress] = useState('');
  const [submitError, setSubmitError] = useState('');

  /* ── draft helpers ─────────────────────────────────────── */
  const setDelivery = useCallback((patch: Partial<DeliveryDetails>) => setDraftState((d) => ({ ...d, delivery: { ...d.delivery, ...patch } })), []);
  const setDraft = useCallback((patch: Partial<Omit<OrderDraft, 'delivery' | 'children'>>) => setDraftState((d) => ({ ...d, ...patch })), []);
  const setChild = useCallback(
    (i: number, patch: Partial<ChildDraft>) => setDraftState((d) => ({ ...d, children: d.children.map((c, k) => (k === i ? { ...c, ...patch } : c)) })),
    [],
  );
  const addChild = () => {
    setDraftState((d) => {
      const last = d.children[d.children.length - 1];
      // Siblings usually share school and cover choice.
      const next = emptyChild({
        school_name: last?.school_name ?? '',
        cover_design: last?.cover_design,
        plastic_type: last?.plastic_type,
        label_subject_mode: last?.label_subject_mode,
        cover_notes: last?.cover_notes,
      });
      return { ...d, children: [...d.children, next] };
    });
    setActiveChild(draft.children.length);
  };
  const removeChild = (i: number) => {
    setDraftState((d) => ({ ...d, children: d.children.filter((_, k) => k !== i) }));
    setActiveChild(Math.max(0, i - 1));
  };

  // Keep a file-less copy so a Google redirect or accidental refresh doesn't lose typing.
  useEffect(() => {
    sessionStorage.setItem(DRAFT_KEY, JSON.stringify(serializableDraft(draft)));
  }, [draft]);

  /* ── prefill from profile ──────────────────────────────── */
  useEffect(() => {
    if (!user || reorderId) return;
    setDraftState((d) => {
      if (d.delivery.full_name || d.delivery.phone_primary || d.delivery.address) {
        return d.delivery.email ? d : { ...d, delivery: { ...d.delivery, email: user.email ?? '' } };
      }
      return {
        ...d,
        delivery: {
          ...d.delivery,
          full_name: profile?.full_name ?? (user.user_metadata?.full_name as string | undefined) ?? '',
          email: profile?.email ?? user.email ?? '',
          phone_primary: profile?.phone_primary ?? '',
          phone_primary_whatsapp: profile?.phone_primary_whatsapp ?? true,
          phone_secondary: profile?.phone_secondary ?? '',
          address: profile?.address ?? '',
          city: profile?.city ?? '',
          landmark: profile?.landmark ?? '',
        },
      };
    });
  }, [user, profile, reorderId]);

  useEffect(() => {
    if (!user) {
      setSavedChildren([]);
      return;
    }
    supabase
      .from('saved_children')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at')
      .then(({ data }) => setSavedChildren((data as SavedChild[]) ?? []));
  }, [user]);

  /* ── prefill from a previous order (Reorder) ───────────── */
  useEffect(() => {
    if (!reorderId || !user) return;
    fetchOrder(reorderId)
      .then((o) => {
        if (!o) return;
        setDraftState({
          delivery: { ...emptyDelivery(), ...o.delivery_details },
          needed_by_date: '',
          payment_method: o.payment_method,
          children: o.order_children.map((c) =>
            emptyChild({
              key: newKey(),
              child_name: c.child_name,
              school_name: c.school_name ?? '',
              grade: c.grade ?? '',
              class_section: c.class_section ?? '',
              index_number: c.index_number ?? '',
              service_type: c.service_type,
              cover_design: c.cover_design,
              cover_notes: c.cover_notes ?? '',
              plastic_type: c.plastic_type,
              label_subject_mode: c.label_subject_mode,
              name_card: c.name_card ?? 'plain',
              addons: c.stationery_addons?.items ?? [],
              addon_notes: c.stationery_addons?.notes ?? '',
            }),
          ),
        });
        setReorderNote(`Copied details from ${o.order_code}. Update the grade and add this year’s book list.`);
      })
      .catch(() => undefined);
  }, [reorderId, user]);

  /* ── navigation ────────────────────────────────────────── */
  const scrollTop = () => topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  function goTo(target: number) {
    // Moving forward must pass every step in between.
    for (let s = 1; s < target; s++) {
      const e = validateStep(s, draft);
      if (Object.keys(e).length) {
        setErrors(e);
        setStep(s);
        const c = firstChildWithError(e);
        if (c >= 0) setActiveChild(c);
        scrollTop();
        return;
      }
    }
    setErrors({});
    setStep(target);
    if (target === 3) setActiveChild((a) => Math.max(0, Math.min(a, draft.children.length - 1)));
    scrollTop();
  }

  const stepProps: StepProps = { draft, errors, setDelivery, setDraft, setChild, addChild, removeChild, activeChild, setActiveChild, goTo };

  /* ── submit ────────────────────────────────────────────── */
  async function placeOrder() {
    setSubmitError('');
    for (const s of [1, 2]) {
      if (Object.keys(validateStep(s, draft)).length) return goTo(s + 1);
    }
    if (!isSupabaseConfigured) {
      setSubmitError('Ordering is switched off in preview mode. Connect Supabase first (see SETUP_AND_DEPLOY.md).');
      return;
    }
    if (!user && password.length < 6) {
      setSubmitError(authMode === 'signup' ? 'Create a password with at least 6 characters.' : 'Enter your password.');
      return;
    }

    setSubmitting(true);
    try {
      let uid = user?.id;
      const email = draft.delivery.email.trim().toLowerCase();
      if (!uid) {
        if (authMode === 'signup') {
          setProgress('Creating your account…');
          const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: { data: { full_name: draft.delivery.full_name.trim() }, emailRedirectTo: authRedirectUrl() },
          });
          if (error) {
            if (/already/i.test(error.message)) setAuthMode('signin');
            throw error;
          }
          if (!data.session) {
            // Email confirmation is on: keep everything in memory and let them sign in after confirming.
            setAwaitingConfirm(true);
            setAuthMode('signin');
            setSubmitting(false);
            setProgress('');
            return;
          }
          uid = data.session.user.id;
        } else {
          setProgress('Signing you in…');
          const { data, error } = await supabase.auth.signInWithPassword({ email, password });
          if (error) throw error;
          uid = data.user.id;
        }
      }

      const orderId = await submitOrder(draft, uid, setProgress);
      sessionStorage.removeItem(DRAFT_KEY);
      navigate(`/orders/${orderId}?placed=1`, { replace: true });
    } catch (e) {
      setSubmitError(friendlyError(e));
      setSubmitting(false);
      setProgress('');
    }
  }

  const accountBox = user ? (
    <p className="flex items-center gap-2 text-[0.95rem] text-ink-200">
      <Check className="size-4 text-emerald-400" aria-hidden /> Signed in as <strong className="text-white">{user.email}</strong>. We’ll save this order to your account.
    </p>
  ) : (
    <section className="rounded-2xl bg-night-850 p-5 ring-1 ring-white/10 sm:p-6">
      {awaitingConfirm && (
        <Alert tone="warn" title="Confirm your email to finish" className="mb-4">
          We sent a link to <strong>{draft.delivery.email}</strong>. Tap it, come back to this tab, and press “Sign in & place order”. Your photos are still here.
        </Alert>
      )}
      <div className="flex items-start gap-3.5">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-kraft-200 to-kraft-500 text-night-950 shadow-[inset_0_1px_0_rgb(255_255_255/0.4),0_0_18px_-4px_rgb(205_166_124/0.8)]">
          <KeyRound className="size-5" strokeWidth={2.25} aria-hidden />
        </span>
        <div className="min-w-0">
          <h3 className="text-lg font-medium">{authMode === 'signup' ? 'Create a quick password to track your order' : 'Sign in to place your order'}</h3>
          <p className="mt-1 text-[0.95rem] text-ink-200">
            {authMode === 'signup'
              ? 'Your order is saved to an account, so you can check its progress, approve the quote and upload the payment slip. It uses the email you entered above: '
              : 'Account email: '}
            <strong className="break-words text-white">{draft.delivery.email || '—'}</strong>
          </p>
        </div>
      </div>
      <Input
        wrapClassName="mt-6"
        label={authMode === 'signup' ? 'Set a password' : 'Password'}
        type="password"
        autoComplete={authMode === 'signup' ? 'new-password' : 'current-password'}
        minLength={6}
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        hint={authMode === 'signup' ? 'At least 6 characters.' : undefined}
      />
      <button
        type="button"
        className="mt-4 text-[0.95rem] font-medium text-brand-300 hover:underline"
        onClick={() => {
          setAuthMode((m) => (m === 'signup' ? 'signin' : 'signup'));
          setSubmitError('');
        }}
      >
        {authMode === 'signup' ? 'Already have an account? Sign in here' : 'New here? Create a password instead'}
      </button>
    </section>
  );

  const current = STEPS[shownStep - 1];

  return (
    <div className="mx-auto max-w-3xl scroll-mt-16 pb-32 sm:scroll-mt-20 sm:px-4 sm:pt-8" ref={topRef}>
      <div className="wizard-panel relative px-4 pt-6 pb-8 sm:rounded-[1.75rem] sm:px-8 sm:pt-8 sm:pb-10">
      <StepSheet ref={sheet} />
      {/* Google / Microsoft banner — only on step 1, before any files are added */}
      {!user && !loading && step === 1 && providers.length > 0 && (
        <div className="mb-7 space-y-4 rounded-2xl bg-night-850 p-4 ring-1 ring-white/10 sm:p-5">
          <div>
            <p className="font-medium text-white">Fill this in faster next time</p>
            <p className="text-sm text-ink-200">Continue with {providerNames(providers)} and we’ll remember your details. Or just carry on below.</p>
          </div>
          <SocialSignIn providers={providers} nextPath="/order/new" onError={setSubmitError} />
        </div>
      )}

      {/* Progress */}
      <nav aria-label="Order progress" className="mb-10">
        <p className="text-sm font-medium text-ink-300">
          Step {shownStep} of {STEPS.length}
        </p>
        <h1 className="mt-0.5 text-3xl font-semibold sm:text-4xl">{current.title}</h1>
        <StepRoute steps={STEPS} step={step} onGo={goTo} />
      </nav>

      {reorderNote && step <= 2 && (
        <Alert tone="info" className="mb-6">
          {reorderNote}
        </Alert>
      )}
      {Object.keys(errors).length > 0 && (
        <Alert tone="error" className="mb-6">
          A few details are missing. They’re marked below.
        </Alert>
      )}

      <div key={shownStep} className="step-enter" style={{ ['--dx' as string]: `${turnDir * 18}px` }}>
        {shownStep === 1 && <StepContact {...stepProps} />}
        {shownStep === 2 && <StepChildren {...stepProps} savedChildren={savedChildren} />}
        {shownStep === 3 && <StepCovers {...stepProps} />}
        {shownStep === 4 && <StepReview {...stepProps} accountBox={accountBox} />}
      </div>

      {submitError && (
        <Alert tone="error" className="mt-6">
          {submitError}
        </Alert>
      )}
      </div>

      {/* Sticky action bar — thumb-reachable on phones */}
      <div className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-white/8 bg-night-950/85 backdrop-blur" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-3">
          {step > 1 && (
            <Button variant="secondary" size="lg" className="px-4" onClick={() => goTo(step - 1)} disabled={submitting} aria-label="Back">
              <ArrowLeft className="size-5" aria-hidden />
            </Button>
          )}
          {step < 4 ? (
            <Button size="lg" className="flex-1" onClick={() => goTo(step + 1)}>
              Continue to {STEPS[step].short.toLowerCase()}
            </Button>
          ) : (
            <Button
              size="lg"
              className="flex-1"
              onClick={placeOrder}
              disabled={submitting}
              icon={submitting ? <Loader2 className="size-5 animate-spin" aria-hidden /> : !user && authMode === 'signin' ? <LogIn className="size-5" aria-hidden /> : undefined}
            >
              {submitting ? progress || 'Placing order…' : !user && authMode === 'signin' ? 'Sign in & place order' : 'Place order'}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
