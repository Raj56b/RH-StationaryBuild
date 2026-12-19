import { Banknote, FileImage, ListChecks, Pencil, Truck } from 'lucide-react';
import type { ReactNode } from 'react';
import { Alert, ChoiceGroup, Detail } from '../../components/ui';
import { siteConfig } from '../../config/siteConfig';
import { cardThemeName } from '../../components/namecards/themes';
import { shortDate } from '../../lib/format';
import { countCards, subjectSummary } from '../../lib/labels';
import type { StepProps } from './shared';

function EditLink({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button type="button" onClick={onClick} className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-300 hover:underline" aria-label={label}>
      <Pencil className="size-3.5" aria-hidden /> Edit
    </button>
  );
}

export function BankDetails() {
  const b = siteConfig.bankTransfer;
  return (
    <dl className="rounded-xl bg-brand-500/10 px-4 py-3 ring-2 ring-brand-400/35">
      <p className="mb-1 font-medium text-white">Our bank account</p>
      <Detail label="Bank">{b.bankName}</Detail>
      <Detail label="Branch">{b.branch}</Detail>
      {b.accountName && <Detail label="Account name">{b.accountName}</Detail>}
      <Detail label="Account no.">
        <span className="font-medium tracking-wide">{b.accountNumber}</span>
      </Detail>
      <p className="mt-2 text-sm font-medium text-ink-100">{b.referenceHint}</p>
    </dl>
  );
}

export function StepReview({ draft, setDraft, goTo, setActiveChild, accountBox }: StepProps & { accountBox: ReactNode }) {
  const d = draft.delivery;
  return (
    <div className="space-y-7">
      <section className="rounded-2xl bg-night-850 p-5 ring-1 ring-white/8 sm:p-6">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-lg font-medium">
            <Truck className="size-5 text-ink-200" aria-hidden /> Delivery
          </h3>
          <EditLink onClick={() => goTo(1)} label="Edit delivery details" />
        </div>
        <dl>
          <Detail label="Name">{d.full_name}</Detail>
          <Detail label="Phone">
            {d.phone_primary}
            {d.phone_primary_whatsapp && <span className="ml-2 text-sm text-emerald-300">WhatsApp</span>}
            {d.phone_secondary && <span className="block text-ink-200">{d.phone_secondary}</span>}
          </Detail>
          <Detail label="Email">{d.email}</Detail>
          <Detail label="Address">
            {d.address}, {d.city}
            {d.landmark && <span className="block text-ink-200">{d.landmark}</span>}
          </Detail>
          {draft.needed_by_date && <Detail label="Needed by">{shortDate(draft.needed_by_date)}</Detail>}
        </dl>
      </section>

      {draft.children.map((c, i) => {
        const items = c.manual_items.filter((m) => m.name.trim()).length;
        const design = siteConfig.coverDesigns.find((x) => x.id === c.cover_design);
        const plastic = siteConfig.plasticTypes.find((x) => x.id === c.plastic_type);
        return (
          <section key={c.key} className="rounded-2xl bg-night-850 p-5 ring-1 ring-white/8 sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h3 className="min-w-0 truncate text-lg font-medium">{c.child_name}</h3>
              <EditLink
                onClick={() => {
                  setActiveChild(i);
                  goTo(2);
                }}
                label={`Edit ${c.child_name}`}
              />
            </div>
            <dl>
              <Detail label="School">
                {c.school_name}, Grade {c.grade}
                {c.class_section && ` ${c.class_section}`}
              </Detail>
              <Detail label="Service">{c.service_type === 'full_package' ? 'Full package' : 'Covering only'}</Detail>
              <Detail label="Book list">
                <span className="flex flex-wrap gap-x-4 gap-y-1">
                  {c.files.length > 0 && (
                    <span className="inline-flex items-center gap-1.5">
                      <FileImage className="size-4 text-ink-300" aria-hidden /> {c.files.length} photo{c.files.length > 1 && 's'}
                    </span>
                  )}
                  {items > 0 && (
                    <span className="inline-flex items-center gap-1.5">
                      <ListChecks className="size-4 text-ink-300" aria-hidden /> {items} typed item{items > 1 && 's'}
                    </span>
                  )}
                  {c.addons.length > 0 && <span>+ {c.addons.length} stationery extra{c.addons.length > 1 && 's'}</span>}
                </span>
              </Detail>
              <Detail label="Name cards">
                {cardThemeName(c.name_card)}
                {c.label_subjects.length > 0 && `, ${countCards(c.label_subjects)} card${countCards(c.label_subjects) > 1 ? 's' : ''}`}
                <span className="block text-ink-200">
                  {c.label_subjects.length > 0 ? subjectSummary(c.label_subjects) : 'We’ll take the subjects from your book list.'}
                </span>
              </Detail>
              <Detail label="Cover">
                {design?.name}, {plastic?.name.toLowerCase()} plastic
                {c.cover_notes && <span className="block text-ink-200">{c.cover_notes}</span>}
                <button
                  type="button"
                  className="mt-0.5 block text-sm font-medium text-brand-300 hover:underline"
                  onClick={() => {
                    setActiveChild(i);
                    goTo(3);
                  }}
                >
                  Change cover
                </button>
              </Detail>
            </dl>
          </section>
        );
      })}

      <section className="rounded-2xl bg-night-850 p-5 ring-1 ring-white/8 sm:p-6">
        <h3 className="mb-4 flex items-center gap-2 text-lg font-medium">
          <Banknote className="size-5 text-ink-200" aria-hidden /> How will you pay?
        </h3>
        <ChoiceGroup
          name="Payment method"
          value={draft.payment_method}
          onChange={(v) => setDraft({ payment_method: v })}
          options={[
            { value: 'cod', label: 'Cash on delivery', description: 'Pay when the books arrive.' },
            { value: 'bank_transfer', label: 'Bank transfer', description: 'Transfer after you approve the quote, then upload the slip.' },
          ]}
        />
        {draft.payment_method === 'bank_transfer' && (
          <div className="mt-5 space-y-4">
            <Alert tone="warn" title="Don’t transfer any money yet">
              First we check your list and send you the exact quote. Once you approve it, pay the quoted total to the account below and upload the
              slip on your order page.
            </Alert>
            <BankDetails />
          </div>
        )}
      </section>

      <Alert tone="info" title="No payment needed right now">
        We’ll review your list, send the exact quote, and start once you approve.
      </Alert>

      {accountBox}
    </div>
  );
}
