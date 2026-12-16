import { Copy } from 'lucide-react';
import { useState } from 'react';
import { CoverPreview } from '../../components/CoverPreview';
import { Button, ChoiceGroup, Input, cx } from '../../components/ui';
import { siteConfig } from '../../config/siteConfig';
import type { StepProps } from './shared';

export function StepCovers({ draft, setChild, activeChild, setActiveChild }: StepProps) {
  const idx = Math.min(Math.max(activeChild, 0), draft.children.length - 1);
  const child = draft.children[idx];
  const [copied, setCopied] = useState(false);
  const subjects = child.manual_items.map((m) => m.name.trim()).filter(Boolean);
  const [subjectIdx, setSubjectIdx] = useState(0);
  const subject = subjects.length ? subjects[subjectIdx % subjects.length] : 'Mathematics';

  const previewProps = {
    childName: child.child_name,
    school: child.school_name,
    grade: child.grade,
    classSection: child.class_section,
    subject,
    subjectMode: child.label_subject_mode,
    plastic: child.plastic_type,
    coverNotes: child.cover_notes,
  };

  function applyToAll() {
    draft.children.forEach((_, i) => {
      if (i !== idx)
        setChild(i, {
          cover_design: child.cover_design,
          cover_notes: child.cover_notes,
          plastic_type: child.plastic_type,
          label_subject_mode: child.label_subject_mode,
        });
    });
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  }

  return (
    <div>
      {draft.children.length > 1 && (
        <div className="mb-6 flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Choose child">
          {draft.children.map((c, i) => (
            <button
              key={c.key}
              type="button"
              role="tab"
              aria-selected={i === idx}
              onClick={() => {
                setActiveChild(i);
                setSubjectIdx(0);
              }}
              className={cx(
                'shrink-0 rounded-full px-4 py-2 font-medium transition-colors',
                i === idx ? 'bg-brand-500 text-white' : 'bg-night-850 text-ink-100 ring-1 ring-white/12',
              )}
            >
              {c.child_name.trim() || `Child ${i + 1}`}
            </button>
          ))}
        </div>
      )}

      <div className="grid gap-10 md:grid-cols-[minmax(0,300px)_1fr]">
        {/* Live preview */}
        <div className="md:sticky md:top-24 md:self-start">
          <div className="mx-auto max-w-[260px] md:max-w-none">
            <CoverPreview design={child.cover_design} {...previewProps} />
          </div>
          <p className="mt-3 text-center text-sm text-ink-300">Live preview with {child.child_name.trim() ? `${child.child_name.trim().split(' ')[0]}’s` : 'your child’s'} label</p>
          {subjects.length > 1 && child.label_subject_mode === 'preprint' && (
            <div className="mt-2 text-center">
              <button type="button" className="text-sm font-medium text-brand-300 hover:underline" onClick={() => setSubjectIdx((s) => s + 1)}>
                Show next subject ({(subjectIdx % subjects.length) + 1} of {subjects.length})
              </button>
            </div>
          )}
        </div>

        <div className="form-sections">
          <div>
            <h3 className="mb-4 text-xl font-medium">Cover style</h3>
            <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Cover style">
              {siteConfig.coverDesigns.map((d) => {
                const active = child.cover_design === d.id;
                return (
                  <button
                    key={d.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setChild(idx, { cover_design: d.id })}
                    className={cx(
                      'flex flex-col overflow-hidden rounded-xl text-left transition-colors',
                      active ? 'bg-brand-500/10 ring-2 ring-brand-400' : 'bg-night-850 ring-1 ring-white/12 hover:ring-white/20',
                    )}
                  >
                    <span className="block bg-night-900 px-6 pt-3">
                      <CoverPreview design={d.id} {...previewProps} plastic="standard_clear" title={d.name} />
                    </span>
                    <span className="block p-3">
                      <span className="block font-medium text-white">{d.name}</span>
                      <span className="block text-sm text-ink-200">{d.short}</span>
                      <span className="mt-1 block text-xs text-ink-300">Best for: {d.bestFor}</span>
                    </span>
                  </button>
                );
              })}
            </div>
            {child.cover_design === 'school' && (
              <Input
                wrapClassName="mt-4"
                label="Paper colours your school asks for"
                placeholder="e.g. Brown for all, or Maths blue, Science green"
                value={child.cover_notes}
                onChange={(e) => setChild(idx, { cover_notes: e.target.value })}
                hint="Name a colour and the preview updates."
              />
            )}
          </div>

          <div>
            <h3 className="mb-4 text-xl font-medium">Protective plastic</h3>
            <ChoiceGroup
              name="Protective plastic"
              columns={1}
              value={child.plastic_type}
              onChange={(v) => setChild(idx, { plastic_type: v })}
              options={siteConfig.plasticTypes.map((p) => ({ value: p.id, label: p.name, description: p.description }))}
            />
          </div>

          <div>
            <h3 className="mb-4 text-xl font-medium">Subject line on labels</h3>
            <ChoiceGroup
              name="Subject line on labels"
              columns={1}
              value={child.label_subject_mode}
              onChange={(v) => setChild(idx, { label_subject_mode: v })}
              options={[
                { value: 'preprint', label: 'Print the subjects', description: 'We print each subject from the book list.' },
                { value: 'blank', label: 'Leave it blank', description: 'Your child writes the subject in later.' },
              ]}
            />
          </div>

          {draft.children.length > 1 && (
            <div className="flex flex-wrap items-center gap-3 rounded-xl bg-night-900 p-4">
              <Button variant="secondary" size="sm" icon={<Copy className="size-4" aria-hidden />} onClick={applyToAll}>
                Use these choices for all children
              </Button>
              {copied && <span className="text-sm font-medium text-emerald-300">Applied to all children</span>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
