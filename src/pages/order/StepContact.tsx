import { Input, Textarea, Toggle } from '../../components/ui';
import { todayIso } from '../../lib/format';
import type { StepProps } from './shared';

export function StepContact({ draft, errors, setDelivery, setDraft }: StepProps) {
  const d = draft.delivery;
  return (
    <div className="form-sections">
      <div>
        <fieldset className="space-y-6">
          <legend className="mb-2 font-display text-xl font-medium text-white">Your details</legend>
          <Input
            label="Full name"
            autoComplete="name"
            value={d.full_name}
            onChange={(e) => setDelivery({ full_name: e.target.value })}
            error={errors.full_name}
          />
          <Input
            label="Email"
            type="email"
            inputMode="email"
            autoComplete="email"
            value={d.email}
            onChange={(e) => setDelivery({ email: e.target.value })}
            error={errors.email}
            hint="We send your quote and updates here."
          />
          <div className="grid gap-x-5 gap-y-6 sm:grid-cols-2">
            <div className="space-y-3">
              <Input
                label="Phone number"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="077 123 4567"
                value={d.phone_primary}
                onChange={(e) => setDelivery({ phone_primary: e.target.value })}
                error={errors.phone_primary}
              />
              <Toggle
                checked={d.phone_primary_whatsapp}
                onChange={(v) => setDelivery({ phone_primary_whatsapp: v })}
                label="Available on WhatsApp"
                description="We’ll send the quote there too."
              />
            </div>
            <Input
              label="Second phone number"
              optional
              type="tel"
              inputMode="tel"
              value={d.phone_secondary}
              onChange={(e) => setDelivery({ phone_secondary: e.target.value })}
              error={errors.phone_secondary}
              hint="Someone else we can call at delivery."
            />
          </div>
        </fieldset>
      </div>

      <div>
        <fieldset className="space-y-6">
          <legend className="mb-2 font-display text-xl font-medium text-white">Delivery</legend>
          <Textarea
            label="Delivery address"
            autoComplete="street-address"
            rows={2}
            value={d.address}
            onChange={(e) => setDelivery({ address: e.target.value })}
            error={errors.address}
          />
          <div className="grid gap-x-5 gap-y-6 sm:grid-cols-2">
            <Input
              label="City or area"
              autoComplete="address-level2"
              value={d.city}
              onChange={(e) => setDelivery({ city: e.target.value })}
              error={errors.city}
            />
            <Input
              label="Nearest landmark or Google Maps link"
              optional
              value={d.landmark}
              onChange={(e) => setDelivery({ landmark: e.target.value })}
              placeholder="Opposite the temple, or a maps.app.goo.gl link"
            />
          </div>
          <div className="grid gap-x-5 gap-y-6 sm:grid-cols-2">
            <Input
              label="School reopens / needed by"
              optional
              type="date"
              min={todayIso()}
              value={draft.needed_by_date}
              onChange={(e) => setDraft({ needed_by_date: e.target.value })}
              hint="We plan delivery to arrive before this date."
            />
            <Textarea
              label="Delivery instructions"
              optional
              rows={2}
              value={d.instructions}
              onChange={(e) => setDelivery({ instructions: e.target.value })}
              placeholder="Call before coming, leave with security…"
            />
          </div>
        </fieldset>
      </div>
    </div>
  );
}
