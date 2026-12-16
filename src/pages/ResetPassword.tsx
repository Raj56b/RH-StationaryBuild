import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert, Button, Input, PageHeader } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { friendlyError, supabase } from '../lib/supabase';

export default function ResetPassword() {
  const { user, clearRecovering } = useAuth();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError('');
    if (password !== confirm) {
      setError('The two passwords do not match.');
      return;
    }
    setBusy(true);
    const { error: err } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (err) setError(friendlyError(err));
    else {
      clearRecovering();
      navigate('/orders', { replace: true });
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <PageHeader title="Choose a new password" />
      {!user ? (
        <Alert tone="warn" title="This reset link has expired or was opened on another device">
          Request a new link from the sign-in page and open it on this device.
        </Alert>
      ) : (
        <form onSubmit={submit} className="space-y-6 rounded-2xl bg-night-850 p-6 ring-1 ring-white/8">
          <Input label="New password" type="password" autoComplete="new-password" minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} required />
          <Input label="Type it again" type="password" autoComplete="new-password" minLength={6} value={confirm} onChange={(e) => setConfirm(e.target.value)} required />
          {error && <Alert tone="error">{error}</Alert>}
          <Button type="submit" className="w-full" loading={busy}>
            Save new password
          </Button>
        </form>
      )}
    </div>
  );
}
