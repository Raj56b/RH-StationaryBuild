import type { CoverDesignId, PlasticTypeId } from '../config/siteConfig';
import { uploadFile } from './files';
import { subjectSummary } from './labels';
import { supabase } from './supabase';
import type {
  DeliveryDetails,
  LabelSubject,
  LabelSubjectMode,
  ManualItem,
  OrderWithRelations,
  PaymentMethod,
  SavedChild,
  ServiceType,
  UploadedFile,
} from './types';

export interface ChildDraft {
  key: string;
  child_name: string;
  school_name: string;
  grade: string;
  class_section: string;
  index_number: string;
  service_type: ServiceType;
  files: File[];
  manual_items: ManualItem[];
  addons: string[];
  addon_notes: string;
  cover_design: CoverDesignId;
  cover_notes: string;
  plastic_type: PlasticTypeId;
  label_subject_mode: LabelSubjectMode;
  name_card: string;
  label_subjects: LabelSubject[];
}

export interface OrderDraft {
  delivery: DeliveryDetails;
  needed_by_date: string;
  payment_method: PaymentMethod;
  children: ChildDraft[];
}

export const newKey = () => Math.random().toString(36).slice(2, 10);

export function emptyChild(partial: Partial<ChildDraft> = {}): ChildDraft {
  return {
    key: newKey(),
    child_name: '',
    school_name: '',
    grade: '',
    class_section: '',
    index_number: '',
    service_type: 'full_package',
    files: [],
    manual_items: [],
    addons: [],
    addon_notes: '',
    cover_design: 'classic',
    cover_notes: '',
    plastic_type: 'standard_clear',
    label_subject_mode: 'preprint',
    name_card: 'plain',
    label_subjects: [],
    ...partial,
  };
}

export function emptyDelivery(): DeliveryDetails {
  return {
    full_name: '',
    email: '',
    phone_primary: '',
    phone_primary_whatsapp: true,
    phone_secondary: '',
    address: '',
    city: '',
    landmark: '',
    instructions: '',
  };
}

export const ORDER_SELECT = '*, order_children(*), order_status_history(*)';

export function sortRelations(order: OrderWithRelations): OrderWithRelations {
  return {
    ...order,
    order_children: [...(order.order_children ?? [])].sort((a, b) => a.sort_order - b.sort_order),
    order_status_history: [...(order.order_status_history ?? [])].sort((a, b) => a.created_at.localeCompare(b.created_at)),
  };
}

export async function fetchOrder(id: string) {
  const { data, error } = await supabase.from('orders').select(ORDER_SELECT).eq('id', id).maybeSingle();
  if (error) throw error;
  return data ? sortRelations(data as OrderWithRelations) : null;
}

const clean = (s: string) => s.trim() || null;

/** The database has no name_card / label_subjects columns yet (schema.sql needs re-running). */
export const isMissingNameCards = (e: { code?: string; message?: string }) =>
  (e.code === 'PGRST204' || e.code === '42703') && /name_card|label_subjects/.test(e.message ?? '');

/** Admin: saves the template and the final subjects from the print page. */
export async function saveNameCards(childId: string, name_card: string, label_subjects: LabelSubject[]) {
  const { error } = await supabase.from('order_children').update({ name_card, label_subjects }).eq('id', childId);
  if (!error) return;
  throw isMissingNameCards(error) ? new Error('Re-run supabase/schema.sql in the SQL Editor first, so orders can store name cards.') : error;
}

/**
 * Uploads files first (so a failed upload leaves no half-made order),
 * then creates the order and its children, then quietly saves the
 * family profile and children for next time.
 */
export async function submitOrder(draft: OrderDraft, userId: string, onProgress?: (msg: string) => void) {
  const orderId = crypto.randomUUID();

  const totalFiles = draft.children.reduce((n, c) => n + c.files.length, 0);
  let done = 0;
  const uploadedPerChild: UploadedFile[][] = [];
  for (const [i, child] of draft.children.entries()) {
    const uploaded: UploadedFile[] = [];
    for (const file of child.files) {
      onProgress?.(`Uploading book list ${done + 1} of ${totalFiles}…`);
      uploaded.push(await uploadFile(file, `${userId}/${orderId}/child-${i + 1}`));
      done++;
    }
    uploadedPerChild.push(uploaded);
  }

  onProgress?.('Creating your order…');
  const d = draft.delivery;
  const delivery_details: DeliveryDetails = {
    full_name: d.full_name.trim(),
    email: d.email.trim().toLowerCase(),
    phone_primary: d.phone_primary.trim(),
    phone_primary_whatsapp: d.phone_primary_whatsapp,
    phone_secondary: d.phone_secondary.trim(),
    address: d.address.trim(),
    city: d.city.trim(),
    landmark: d.landmark.trim(),
    instructions: d.instructions.trim(),
  };

  const { error: orderErr } = await supabase.from('orders').insert({
    id: orderId,
    user_id: userId,
    delivery_details,
    payment_method: draft.payment_method,
    needed_by_date: draft.needed_by_date || null,
  });
  if (orderErr) throw orderErr;

  const rows = draft.children.map((c, i) => ({
    order_id: orderId,
    sort_order: i,
    child_name: c.child_name.trim(),
    school_name: clean(c.school_name),
    grade: clean(c.grade),
    class_section: clean(c.class_section),
    index_number: clean(c.index_number),
    service_type: c.service_type,
    cover_design: c.cover_design,
    cover_notes: clean(c.cover_notes),
    plastic_type: c.plastic_type,
    label_subject_mode: c.label_subject_mode,
    name_card: c.name_card,
    label_subjects: c.label_subjects,
    manual_items: c.manual_items
      .filter((m) => m.name.trim())
      .map((m) => ({ name: m.name.trim(), qty: Math.max(1, Number(m.qty) || 1), notes: m.notes.trim() })),
    stationery_addons: { items: c.addons, notes: c.addon_notes.trim() },
    uploaded_files: uploadedPerChild[i],
  }));
  let { error: childErr } = await supabase.from('order_children').insert(rows);
  if (childErr && isMissingNameCards(childErr)) {
    // schema.sql hasn't been re-run since name cards were added: keep the choice in the notes instead of losing the order.
    const older = rows.map(({ name_card, label_subjects, ...row }) => ({
      ...row,
      stationery_addons: {
        ...row.stationery_addons,
        notes: [row.stationery_addons.notes, `Name cards: ${name_card}${label_subjects.length ? ` (${subjectSummary(label_subjects)})` : ''}`].filter(Boolean).join('\n'),
      },
    }));
    ({ error: childErr } = await supabase.from('order_children').insert(older));
  }
  if (childErr) throw childErr;

  onProgress?.('Saving your details for next time…');
  await saveFamilyProfile(userId, delivery_details, draft.children).catch(() => undefined);

  return orderId;
}

/** Silent profile + saved-children upsert from a submitted order. */
export async function saveFamilyProfile(userId: string, d: DeliveryDetails, children: ChildDraft[]) {
  await supabase
    .from('profiles')
    .update({
      full_name: d.full_name || null,
      phone_primary: d.phone_primary || null,
      phone_primary_whatsapp: d.phone_primary_whatsapp,
      phone_secondary: d.phone_secondary || null,
      address: d.address || null,
      city: d.city || null,
      landmark: d.landmark || null,
    })
    .eq('id', userId);

  const { data: existing } = await supabase.from('saved_children').select('*').eq('user_id', userId);
  const saved = (existing ?? []) as SavedChild[];
  const norm = (s: string | null) => (s ?? '').trim().toLowerCase();

  for (const c of children) {
    const match = saved.find((s) => norm(s.child_name) === norm(c.child_name));
    const fields = {
      child_name: c.child_name.trim(),
      school_name: clean(c.school_name),
      grade: clean(c.grade),
      class_section: clean(c.class_section),
      index_number: clean(c.index_number),
    };
    if (match) await supabase.from('saved_children').update(fields).eq('id', match.id);
    else await supabase.from('saved_children').insert({ ...fields, user_id: userId });
  }
}
