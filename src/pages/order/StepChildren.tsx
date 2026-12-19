import { BookOpen, ChevronDown, PackagePlus, Sparkles, Tags, Trash2 } from 'lucide-react';
import { useId } from 'react';
import { FileUploader } from '../../components/FileUploader';
import { Alert, Button, Input, Textarea, cx } from '../../components/ui';
import { siteConfig } from '../../config/siteConfig';
import { syncSubjects } from '../../lib/labels';
import type { ChildDraft } from '../../lib/orders';
import type { ManualItem, SavedChild } from '../../lib/types';
import { AddChildCard, AddonChips, ServiceChoice, TypeItemsRow } from './ChildParts';
import { BooksToLabel, NameCardPicker } from './NameCards';
import type { StepProps } from './shared';

const fieldClass =
  'w-full min-w-0 rounded-lg bg-night-850 px-3 py-2.5 ring-1 ring-white/12 placeholder:text-ink-400 focus:ring-2 focus:ring-brand-500 focus:outline-none';

function ManualItems({ items, onChange }: { items: ManualItem[]; onChange: (items: ManualItem[]) => void }) {
  const listId = useId();
  const update = (i: number, patch: Partial<ManualItem>) => onChange(items.map((it, k) => (k === i ? { ...it, ...patch } : it)));
  return (
    <div>
      {/* Suggestions show as a dropdown; anything else can still be typed. */}
      <datalist id={`${listId}-items`}>
        {siteConfig.itemSuggestions.map((s) => (
          <option key={s} value={s} />
        ))}
      </datalist>
      <datalist id={`${listId}-brands`}>
        {siteConfig.brandSuggestions.map((s) => (
          <option key={s} value={s} />
        ))}
      </datalist>

      {items.length > 0 && (
        <>
          <div className="mb-1.5 hidden grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_5rem_2.5rem] gap-2 px-2 text-sm font-medium text-ink-200 sm:grid">
            <span>Book or item</span>
            <span>Brand / notes</span>
            <span className="text-center">Qty</span>
          </div>
          <ul className="mb-3 space-y-2">
            {items.map((it, i) => (
              <li
                key={i}
                className="grid grid-cols-[minmax(0,1fr)_5rem_2.5rem] gap-2 rounded-xl bg-white/[0.04] p-2 sm:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_5rem_2.5rem]"
              >
                <input
                  aria-label={`Item ${i + 1} name`}
                  list={`${listId}-items`}
                  className={cx(fieldClass, 'col-span-2 col-start-1 row-start-1 sm:col-span-1')}
                  placeholder="Pick or type a book or item"
                  value={it.name}
                  onChange={(e) => update(i, { name: e.target.value })}
                  autoFocus={i === items.length - 1 && !it.name}
                />
                <input
                  aria-label={`Item ${i + 1} brand or notes`}
                  list={`${listId}-brands`}
                  className={cx(fieldClass, 'col-start-1 row-start-2 sm:col-start-2 sm:row-start-1')}
                  placeholder="Brand or notes"
                  value={it.notes}
                  onChange={(e) => update(i, { notes: e.target.value })}
                />
                <input
                  aria-label={`Item ${i + 1} quantity`}
                  type="number"
                  inputMode="numeric"
                  min={1}
                  className={cx(fieldClass, 'col-start-2 row-start-2 text-center sm:col-start-3 sm:row-start-1')}
                  value={it.qty}
                  onChange={(e) => update(i, { qty: Math.max(1, Number(e.target.value) || 1) })}
                />
                <button
                  type="button"
                  onClick={() => onChange(items.filter((_, k) => k !== i))}
                  className="col-start-3 row-start-1 flex size-10 items-center justify-center self-center rounded-lg text-ink-300 hover:bg-night-850 hover:text-rose-300 sm:col-start-4"
                  aria-label={`Remove item ${i + 1}`}
                >
                  <Trash2 className="size-4" />
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
      <TypeItemsRow hasItems={items.length > 0} onClick={() => onChange([...items, { name: '', qty: 1, notes: '' }])} />
    </div>
  );
}

function ChildCard({
  child,
  index,
  open,
  onToggle,
  onChange,
  onRemove,
  canRemove,
  errors,
  saved,
}: {
  child: ChildDraft;
  index: number;
  open: boolean;
  onToggle: () => void;
  onChange: (patch: Partial<ChildDraft>) => void;
  onRemove: () => void;
  canRemove: boolean;
  errors: Record<string, string>;
  saved: SavedChild[];
}) {
  const err = (k: string) => errors[`c${index}.${k}`];
  const hasError = Object.keys(errors).some((k) => k.startsWith(`c${index}.`));
  const listCount = child.files.length + child.manual_items.filter((m) => m.name.trim()).length;
  const toggleAddon = (a: string) =>
    onChange({
      addons: child.addons.includes(a) ? child.addons.filter((x) => x !== a) : [...child.addons, a],
    });

  return (
    <article className={cx('overflow-hidden rounded-2xl bg-night-850 ring-1', hasError && !open ? 'ring-rose-400/40' : 'ring-white/8')}>
      <button type="button" onClick={onToggle} aria-expanded={open} className="flex w-full items-center gap-3 p-4 text-left sm:p-5">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-kraft-400/15 font-display font-semibold text-kraft-200">
          {index + 1}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-medium text-white">{child.child_name.trim() || `Child ${index + 1}`}</span>
          <span className="block truncate text-sm text-ink-300">
            {[child.school_name, child.grade && `Grade ${child.grade}`].filter(Boolean).join(', ') || 'Add school and grade'}
            {listCount > 0 && `  •  ${listCount} on list`}
          </span>
        </span>
        <ChevronDown className={cx('size-5 shrink-0 text-ink-300 transition-transform', open && 'rotate-180')} aria-hidden />
      </button>

      {open && (
        <div className="form-sections border-t border-white/8 p-4 sm:p-6">
          <div className="space-y-6">
            {saved.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {saved.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() =>
                      onChange({
                        child_name: s.child_name,
                        school_name: s.school_name ?? '',
                        grade: s.grade ?? '',
                        class_section: s.class_section ?? '',
                        index_number: s.index_number ?? '',
                      })
                    }
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-brand-500/10 px-4 py-2 text-[0.95rem] font-medium text-brand-200 ring-1 ring-brand-400/25 hover:bg-brand-500/20"
                  >
                    <Sparkles className="size-4" aria-hidden /> Auto-fill: {s.child_name}
                  </button>
                ))}
              </div>
            )}

            <div className="grid gap-x-5 gap-y-6 sm:grid-cols-2">
              <Input
                wrapClassName="sm:col-span-2"
                label="Child’s full name"
                hint="Exact spelling — this is printed on every label."
                value={child.child_name}
                onChange={(e) => onChange({ child_name: e.target.value })}
                error={err('child_name')}
                autoComplete="off"
              />
              <Input label="School" value={child.school_name} onChange={(e) => onChange({ school_name: e.target.value })} error={err('school_name')} />
              <Input
                label="Grade"
                inputMode="numeric"
                placeholder="e.g. 4"
                value={child.grade}
                onChange={(e) => onChange({ grade: e.target.value })}
                error={err('grade')}
              />
              <Input
                label="Class / section"
                optional
                placeholder="e.g. B"
                value={child.class_section}
                onChange={(e) => onChange({ class_section: e.target.value })}
              />
              <Input label="Admission / index no." optional value={child.index_number} onChange={(e) => onChange({ index_number: e.target.value })} />
            </div>
          </div>

          <div>
            <p className="mb-4 font-display text-lg font-medium text-white">What do you need?</p>
            <ServiceChoice value={child.service_type} onChange={(v) => onChange({ service_type: v })} />
          </div>

          <div>
            <p className="mb-1.5 flex items-center gap-2 font-display text-lg font-medium text-white">
              <BookOpen className="size-5 text-ink-200" aria-hidden /> Book list
            </p>
            <p className="mb-5 text-sm text-ink-300">A photo is enough. Type items too if you want to add or change anything.</p>
            <FileUploader files={child.files} onChange={(files) => onChange({ files })} />
            <div className="mt-6">
              <ManualItems
                items={child.manual_items}
                onChange={(manual_items) => onChange({ manual_items, label_subjects: syncSubjects(child.label_subjects, child.manual_items, manual_items) })}
              />
            </div>
            {err('list') && (
              <Alert tone="error" className="mt-3">
                {err('list')}
              </Alert>
            )}
          </div>

          <div>
            <p className="mb-1.5 flex items-center gap-2 font-display text-lg font-medium text-white">
              <Tags className="size-5 text-ink-200" aria-hidden /> Name cards
            </p>
            <p className="mb-6 text-sm text-ink-200">Every book gets a name card. Tell us which books, then pick a design.</p>
            <p className="mb-3 font-medium text-white">Books to label</p>
            <BooksToLabel value={child.label_subjects} onChange={(label_subjects) => onChange({ label_subjects })} />
            <p className="mt-8 mb-3 font-medium text-white">Choose a design</p>
            <NameCardPicker child={child} onChange={onChange} />
          </div>

          <div>
            <div className="mb-5 flex items-center justify-between gap-3">
              <p className="flex items-center gap-2 font-display text-lg font-medium text-white">
                <PackagePlus className="size-5 text-ink-200" aria-hidden /> Extra stationery
              </p>
              <span
                className={cx(
                  'rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors',
                  child.addons.length ? 'bg-emerald-400/15 text-emerald-200' : 'bg-white/6 text-ink-300',
                )}
              >
                {child.addons.length ? `${child.addons.length} picked` : 'Tap to add'}
              </span>
            </div>
            <AddonChips items={siteConfig.stationeryAddons} selected={child.addons} onToggle={toggleAddon} />
            <Textarea
              wrapClassName="mt-7"
              label="Anything else"
              optional
              rows={2}
              placeholder="e.g. 2 extra CR books, Atlas brand pencils"
              value={child.addon_notes}
              onChange={(e) => onChange({ addon_notes: e.target.value })}
            />
          </div>

          {canRemove && (
            <div>
              <Button variant="danger" size="sm" icon={<Trash2 className="size-4" aria-hidden />} onClick={onRemove}>
                Remove {child.child_name.trim() || `child ${index + 1}`}
              </Button>
            </div>
          )}
        </div>
      )}
    </article>
  );
}

export function StepChildren({
  draft,
  errors,
  setChild,
  addChild,
  removeChild,
  activeChild,
  setActiveChild,
  savedChildren,
}: StepProps & { savedChildren: SavedChild[] }) {
  return (
    <div className="space-y-6">
      {draft.children.map((c, i) => {
        const usedNames = draft.children.filter((_, k) => k !== i).map((x) => x.child_name.trim().toLowerCase());
        return (
          <ChildCard
            key={c.key}
            child={c}
            index={i}
            open={activeChild === i}
            onToggle={() => setActiveChild(activeChild === i ? -1 : i)}
            onChange={(patch) => setChild(i, patch)}
            onRemove={() => removeChild(i)}
            canRemove={draft.children.length > 1}
            errors={errors}
            saved={savedChildren.filter((s) => !usedNames.includes(s.child_name.trim().toLowerCase()))}
          />
        );
      })}
      <AddChildCard onClick={addChild} />
    </div>
  );
}
