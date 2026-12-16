import { Search } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { shortDate } from '../lib/format';
import { friendlyError, isSupabaseConfigured, supabase } from '../lib/supabase';
import type { PublicTrackResult } from '../lib/types';
import { StatusBadge, StatusTimeline } from './StatusTimeline';
import { Alert, Button, Input } from './ui';

/** Order code + phone lookup. The RPC returns status only — no names, prices or addresses. */
export function PublicTracker() {
  const [code, setCode] = useState('');
  const [phone, setPhone] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<PublicTrackResult | null>(null);

  async function lookup(e: FormEvent) {
    e.preventDefault();
    setError('');
    setResult(null);
    if (!isSupabaseConfigured) {
      setError('Tracking is switched off in preview mode.');
      return;
    }
    setBusy(true);
    const { data, error: err } = await supabase.rpc('track_order_public', { p_order_code: code.trim(), p_phone: phone.trim() });
    setBusy(false);
    if (err) setError(friendlyError(err));
    else if (!data) setError('We could not find that order. Check the order code and use the phone number you gave us.');
    else setResult(data as PublicTrackResult);
  }

  return (
    <div>
      <form onSubmit={lookup} className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <Input
          label="Order code"
          placeholder="ORD-2026-1042"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          autoCapitalize="characters"
          required
        />
        <Input label="Phone number" type="tel" inputMode="tel" placeholder="077 123 4567" value={phone} onChange={(e) => setPhone(e.target.value)} required />
        <Button type="submit" loading={busy} icon={<Search className="size-4" aria-hidden />} className="h-[46px]">
          Track
        </Button>
      </form>
      {error && <Alert tone="error" className="mt-4">{error}</Alert>}
      {result && (
        <div className="mt-6 rounded-2xl bg-night-850 p-5 ring-1 ring-white/8">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-display text-xl font-medium text-white">{result.order_code}</p>
              <p className="text-sm text-ink-300">
                Placed {shortDate(result.created_at)}
                {result.needed_by_date && <>, needed by {shortDate(result.needed_by_date)}</>}
              </p>
            </div>
            <StatusBadge status={result.status} />
          </div>
          <StatusTimeline status={result.status} history={result.order_status_history} />
          <p className="mt-5 text-sm text-ink-300">Sign in to see your quote, book list and delivery details.</p>
        </div>
      )}
    </div>
  );
}
