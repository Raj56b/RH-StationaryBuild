import type { ChildDraft, OrderDraft } from '../../lib/orders';
import type { DeliveryDetails } from '../../lib/types';

export type Errors = Record<string, string>;

export interface StepProps {
  draft: OrderDraft;
  errors: Errors;
  setDelivery: (patch: Partial<DeliveryDetails>) => void;
  setDraft: (patch: Partial<Omit<OrderDraft, 'delivery' | 'children'>>) => void;
  setChild: (index: number, patch: Partial<ChildDraft>) => void;
  addChild: () => void;
  removeChild: (index: number) => void;
  activeChild: number;
  setActiveChild: (i: number) => void;
  goTo: (step: number) => void;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phoneDigits = (p: string) => p.replace(/\D/g, '').length;

export function validateStep(step: number, draft: OrderDraft): Errors {
  const e: Errors = {};
  if (step === 1) {
    const d = draft.delivery;
    if (!d.full_name.trim()) e.full_name = 'Enter your name.';
    if (!EMAIL_RE.test(d.email.trim())) e.email = 'Enter a valid email so we can send your quote.';
    if (phoneDigits(d.phone_primary) < 9) e.phone_primary = 'Enter a phone number with at least 9 digits.';
    if (d.phone_secondary.trim() && phoneDigits(d.phone_secondary) < 9) e.phone_secondary = 'Check this number, or leave it blank.';
    if (!d.address.trim()) e.address = 'Enter the delivery address.';
    if (!d.city.trim()) e.city = 'Enter the city or area.';
  }
  if (step === 2) {
    draft.children.forEach((c, i) => {
      if (!c.child_name.trim()) e[`c${i}.child_name`] = 'Enter the name exactly as it should be printed.';
      if (!c.school_name.trim()) e[`c${i}.school_name`] = 'Enter the school name.';
      if (!c.grade.trim()) e[`c${i}.grade`] = 'Enter the grade.';
      const hasList = c.files.length > 0 || c.manual_items.some((m) => m.name.trim()) || c.addons.length > 0 || c.addon_notes.trim();
      if (!hasList) e[`c${i}.list`] = 'Add a photo of the book list, or type at least one item.';
    });
  }
  return e;
}

/** Index of the first child that has an error, so the wizard can open that card. */
export function firstChildWithError(errors: Errors) {
  const keys = Object.keys(errors).filter((k) => /^c\d+\./.test(k));
  if (!keys.length) return -1;
  return Math.min(...keys.map((k) => Number(k.slice(1, k.indexOf('.')))));
}

/** Draft minus File objects, for sessionStorage. */
export function serializableDraft(draft: OrderDraft) {
  return { ...draft, children: draft.children.map((c) => ({ ...c, files: [] })) };
}
