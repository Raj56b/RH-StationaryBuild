import { Pencil, Plus, Trash2, UserRound } from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Alert, Button, EmptyState, Input, PageHeader, Panel, Spinner, Textarea, Toggle } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { friendlyError, supabase } from '../lib/supabase';
import type { SavedChild } from '../lib/types';

type ChildForm = Pick<SavedChild, 'child_name' | 'school_name' | 'grade' | 'class_section' | 'index_number'>;
const blankChild: ChildForm = { child_name: '', school_name: '', grade: '', class_section: '', index_number: '' };

function ChildEditor({ initial, onSave, onCancel }: { initial: ChildForm; onSave: (c: ChildForm) => Promise<void>; onCancel: () => void }) {
  const [c, setC] = useState<ChildForm>(initial);
  const [busy, setBusy] = useState(false);
  const set = (k: keyof ChildForm) => (e: { target: { value: string } }) => setC((x) => ({ ...x, [k]: e.target.value }));
  return (
    <form
      className="grid gap-x-5 gap-y-6 rounded-xl bg-night-900 p-5 sm:grid-cols-2"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        await onSave(c);
        setBusy(false);
      }}
    >
      <Input wrapClassName="sm:col-span-2" label="Child’s full name" value={c.child_name} onChange={set('child_name')} required hint="Exact spelling for labels." />
      <Input label="School" value={c.school_name ?? ''} onChange={set('school_name')} />
      <Input label="Grade" value={c.grade ?? ''} onChange={set('grade')} />
      <Input label="Class / section" optional value={c.class_section ?? ''} onChange={set('class_section')} />
      <Input label="Admission / index no." optional value={c.index_number ?? ''} onChange={set('index_number')} />
      <div className="flex gap-2 pt-1 sm:col-span-2">
        <Button type="submit" loading={busy}>
          Save child
        </Button>
        <Button variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

export default function Profile() {
  const { user, profile, refreshProfile } = useAuth();
  const [form, setForm] = useState({
    full_name: '',
    phone_primary: '',
    phone_primary_whatsapp: true,
    phone_secondary: '',
    address: '',
    city: '',
    landmark: '',
  });
  const [children, setChildren] = useState<SavedChild[] | null>(null);
  const [editing, setEditing] = useState<string | 'new' | null>(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ tone: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (!profile) return;
    setForm({
      full_name: profile.full_name ?? '',
      phone_primary: profile.phone_primary ?? '',
      phone_primary_whatsapp: profile.phone_primary_whatsapp ?? true,
      phone_secondary: profile.phone_secondary ?? '',
      address: profile.address ?? '',
      city: profile.city ?? '',
      landmark: profile.landmark ?? '',
    });
  }, [profile]);

  const loadChildren = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase.from('saved_children').select('*').eq('user_id', user.id).order('created_at');
    setChildren((data as SavedChild[]) ?? []);
  }, [user]);
  useEffect(() => {
    loadChildren();
  }, [loadChildren]);

  async function saveProfile(e: FormEvent) {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    setMsg(null);
    const { error } = await supabase
      .from('profiles')
      .update(Object.fromEntries(Object.entries(form).map(([k, v]) => [k, typeof v === 'string' ? v.trim() || null : v])))
      .eq('id', user.id);
    setSaving(false);
    if (error) setMsg({ tone: 'error', text: friendlyError(error) });
    else {
      setMsg({ tone: 'success', text: 'Details saved. Your next order will fill in by itself.' });
      refreshProfile();
    }
  }

  async function saveChild(id: string | 'new', c: ChildForm) {
    if (!user) return;
    const clean = Object.fromEntries(Object.entries(c).map(([k, v]) => [k, (v ?? '').trim() || null])) as ChildForm;
    const { error } =
      id === 'new' ? await supabase.from('saved_children').insert({ ...clean, user_id: user.id }) : await supabase.from('saved_children').update(clean).eq('id', id);
    if (error) setMsg({ tone: 'error', text: friendlyError(error) });
    setEditing(null);
    loadChildren();
  }

  async function deleteChild(c: SavedChild) {
    if (!window.confirm(`Remove ${c.child_name} from your saved children? Past orders are not affected.`)) return;
    await supabase.from('saved_children').delete().eq('id', c.id);
    loadChildren();
  }

  if (!profile && !children) return <Spinner />;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <PageHeader title="Family profile" subtitle="Saved from your orders. Change anything here and the next order fills in by itself." />

      <div className="space-y-7">
        <Panel>
          <h2 className="mb-6 text-xl font-medium">Parent & delivery</h2>
          <form onSubmit={saveProfile} className="space-y-6">
            <div className="grid gap-x-5 gap-y-6 sm:grid-cols-2">
              <Input label="Full name" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} />
              <Input label="Email" value={profile?.email ?? user?.email ?? ''} disabled hint="Your sign-in email." />
              <div className="space-y-3">
                <Input label="Phone number" type="tel" value={form.phone_primary} onChange={(e) => setForm({ ...form, phone_primary: e.target.value })} />
                <Toggle checked={form.phone_primary_whatsapp} onChange={(v) => setForm({ ...form, phone_primary_whatsapp: v })} label="Available on WhatsApp" />
              </div>
              <Input label="Second phone number" optional type="tel" value={form.phone_secondary} onChange={(e) => setForm({ ...form, phone_secondary: e.target.value })} />
            </div>
            <Textarea label="Delivery address" rows={2} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
            <div className="grid gap-x-5 gap-y-6 sm:grid-cols-2">
              <Input label="City or area" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
              <Input
                label="Nearest landmark"
                optional
                placeholder="e.g. Opposite the temple"
                hint="Or paste a Google Maps link."
                value={form.landmark}
                onChange={(e) => setForm({ ...form, landmark: e.target.value })}
              />
            </div>
            {msg && <Alert tone={msg.tone}>{msg.text}</Alert>}
            <Button type="submit" loading={saving}>
              Save details
            </Button>
          </form>
        </Panel>

        <Panel>
          <div className="mb-6 flex items-center justify-between gap-3">
            <h2 className="text-xl font-medium">Saved children</h2>
            {editing !== 'new' && (
              <Button variant="secondary" size="sm" icon={<Plus className="size-4" aria-hidden />} onClick={() => setEditing('new')}>
                Add child
              </Button>
            )}
          </div>
          {editing === 'new' && (
            <div className="mb-6">
              <ChildEditor initial={blankChild} onSave={(c) => saveChild('new', c)} onCancel={() => setEditing(null)} />
            </div>
          )}
          {children && children.length === 0 && editing !== 'new' ? (
            <EmptyState icon={<UserRound className="size-10" />} title="No children saved yet">
              They’re added automatically when you place an order.
            </EmptyState>
          ) : (
            <ul className="divide-y divide-white/8">
              {children?.map((c) => (
                <li key={c.id} className="py-4">
                  {editing === c.id ? (
                    <ChildEditor initial={c} onSave={(v) => saveChild(c.id, v)} onCancel={() => setEditing(null)} />
                  ) : (
                    <div className="flex items-center gap-3">
                      <div className="min-w-0 flex-1">
                        <p className="font-medium text-white">{c.child_name}</p>
                        <p className="truncate text-sm text-ink-200">
                          {[c.school_name, c.grade && `Grade ${c.grade}${c.class_section ? ` ${c.class_section}` : ''}`, c.index_number && `Index ${c.index_number}`]
                            .filter(Boolean)
                            .join(', ')}
                        </p>
                      </div>
                      <Button variant="ghost" size="sm" onClick={() => setEditing(c.id)} aria-label={`Edit ${c.child_name}`}>
                        <Pencil className="size-4" /> Edit
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => deleteChild(c)} aria-label={`Delete ${c.child_name}`} className="text-rose-300">
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}
