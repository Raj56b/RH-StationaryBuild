import type { LabelSubject, ManualItem } from './types';

export const MAX_PER_SUBJECT = 20;

/** Words that point at a subject in a typed item. First match wins, so narrow words come first. */
const SUBJECT_WORDS: [RegExp, string][] = [
  [/\benvironment/i, 'Environment Studies'],
  [/\bmath(s|ematics)?\b/i, 'Mathematics'],
  [/\b(buddhism|catholicism|christianity|islam|hinduism)\b/i, 'Religion'],
  [/\breligion\b/i, 'Religion'],
  [/\bscience\b/i, 'Science'],
  [/\bhistory\b/i, 'History'],
  [/\bgeography\b/i, 'Geography'],
  [/\bcivics?\b/i, 'Civics'],
  [/\b(health|physical education)\b/i, 'Health & PE'],
  [/\b(ict|computer)\b/i, 'ICT'],
  [/\bcommerce\b/i, 'Commerce'],
  [/\b(art|drawing)\b/i, 'Art'],
  [/\bmusic\b/i, 'Music'],
  [/\bdancing\b/i, 'Dancing'],
  [/\bsinhala\b/i, 'Sinhala'],
  [/\btamil\b/i, 'Tamil'],
  [/\benglish\b/i, 'English'],
];
/** Things that are never covered or labelled, even when they name a subject ("Mathematical instrument box"). */
const NOT_A_BOOK = /\b(box|pens?|pencils?|ruler|glue|bottle|calculator|crayons?|colou?rs|pastels?|scissors|erasers?|sharpeners?|brush(es)?)\b/i;

const clampQty = (n: number) => Math.min(MAX_PER_SUBJECT, Math.max(1, Math.round(n) || 1));

/** Adds `qty` to a subject, joining it with one already on the list. Taking it to zero removes it. */
export function addSubject(list: LabelSubject[], name: string, qty: number): LabelSubject[] {
  const key = name.trim().toLowerCase();
  if (!key) return list;
  const at = list.findIndex((s) => s.name.toLowerCase() === key);
  if (at < 0) return qty > 0 ? [...list, { name: name.trim(), qty: clampQty(qty) }] : list;
  const next = list[at].qty + qty;
  return next <= 0 ? list.filter((_, i) => i !== at) : list.map((s, i) => (i === at ? { ...s, qty: clampQty(next) } : s));
}

/** The subjects named by typed items, e.g. "Mathematics textbook" × 2 gives Mathematics × 2. */
export function subjectsFromItems(items: ManualItem[]): LabelSubject[] {
  let list: LabelSubject[] = [];
  for (const item of items) {
    if (NOT_A_BOOK.test(item.name)) continue;
    const text = `${item.name} ${item.notes}`.replace(/\b(sinhala|tamil|english)\s+medium\b/gi, ' ');
    const hit = SUBJECT_WORDS.find(([re]) => re.test(text));
    if (hit) list = addSubject(list, hit[1], item.qty);
  }
  return list;
}

/** Carries a change in the typed items over to the subject list, keeping whatever the parent set by hand. */
export function syncSubjects(list: LabelSubject[], before: ManualItem[], after: ManualItem[]): LabelSubject[] {
  const old = subjectsFromItems(before);
  const now = subjectsFromItems(after);
  let next = list;
  for (const { name } of [...now, ...old.filter((o) => !now.some((n) => n.name === o.name))]) {
    const diff = (now.find((s) => s.name === name)?.qty ?? 0) - (old.find((s) => s.name === name)?.qty ?? 0);
    if (diff) next = addSubject(next, name, diff);
  }
  return next;
}

/** One entry per card: Sinhala × 2 becomes two Sinhala cards. */
export const expandSubjects = (list: LabelSubject[]) => list.flatMap((s) => Array.from({ length: s.qty }, () => s.name));

/** The reverse: groups a list of card subjects back into counts. */
export const groupSubjects = (names: string[]) => names.reduce<LabelSubject[]>((list, n) => addSubject(list, n, 1), []);

export const countCards = (list: LabelSubject[]) => list.reduce((n, s) => n + s.qty, 0);

export const subjectSummary = (list: LabelSubject[]) => list.map((s) => (s.qty > 1 ? `${s.name} × ${s.qty}` : s.name)).join(', ');

/** "4" and "B" become "Grade 4 B"; anything that isn't a number ("O/L", "Grade 4") is kept as typed. */
export function classLine(grade?: string | null, section?: string | null) {
  const g = (grade ?? '').trim();
  return [/^\d/.test(g) ? `Grade ${g}` : g, (section ?? '').trim()].filter(Boolean).join(' ');
}
