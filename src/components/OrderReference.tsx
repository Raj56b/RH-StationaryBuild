import { Download, ExternalLink, FileText, MapPin } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';
import { isPdf } from '../lib/files';
import { shortDate } from '../lib/format';
import { countCards, subjectSummary, subjectsFromItems } from '../lib/labels';
import type { OrderChild, OrderWithRelations } from '../lib/types';
import { CoverPreview } from './CoverPreview';
import { cardThemeName } from './namecards/themes';
import { Detail, Panel } from './ui';

export function isMapsLink(s: string) {
  return /^https?:\/\/(maps\.app\.goo\.gl|goo\.gl\/maps|(www\.)?google\.[a-z.]+\/maps|maps\.google\.)/i.test(s.trim());
}

export function mapsHref(o: OrderWithRelations) {
  const lm = o.delivery_details.landmark ?? '';
  if (isMapsLink(lm)) return lm.trim();
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${o.delivery_details.address}, ${o.delivery_details.city}`)}`;
}

export function DeliveryPanel({ order, showMap }: { order: OrderWithRelations; showMap?: boolean }) {
  const d = order.delivery_details;
  return (
    <Panel>
      <h2 className="mb-2 text-xl font-medium">Delivery</h2>
      <dl>
        <Detail label="Name">{d.full_name}</Detail>
        <Detail label="Phone">
          {d.phone_primary}
          {d.phone_primary_whatsapp && <span className="ml-2 text-sm whitespace-nowrap text-emerald-300">WhatsApp</span>}
          {d.phone_secondary && <span className="block">{d.phone_secondary}</span>}
        </Detail>
        <Detail label="Email">{d.email}</Detail>
        <Detail label="Address">
          {d.address}
          {d.city && `, ${d.city}`}
        </Detail>
        {d.landmark && <Detail label="Landmark">{isMapsLink(d.landmark) ? 'Google Maps pin' : d.landmark}</Detail>}
        {order.needed_by_date && <Detail label="Needed by">{shortDate(order.needed_by_date)}</Detail>}
        {d.instructions && <Detail label="Instructions">{d.instructions}</Detail>}
      </dl>
      {showMap && (
        <a href={mapsHref(order)} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-2 font-medium text-brand-300 hover:underline">
          <MapPin className="size-4" aria-hidden /> Open in Google Maps
        </a>
      )}
    </Panel>
  );
}

function FileGrid({ child, urls, full }: { child: OrderChild; urls: Record<string, string>; full?: boolean }) {
  if (!child.uploaded_files.length) return null;
  return (
    <ul className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
      {child.uploaded_files.map((f) => {
        const url = urls[f.path];
        return (
          <li key={f.path} className="overflow-hidden rounded-xl bg-night-900 ring-1 ring-white/8">
            <a href={url} target="_blank" rel="noopener noreferrer" className="block aspect-[3/4]" aria-label={`Open ${f.name}`}>
              {url && !isPdf(f) ? (
                <img src={url} alt={f.name} className="size-full object-cover" loading="lazy" />
              ) : (
                <span className="flex size-full flex-col items-center justify-center gap-2 p-2 text-center text-ink-200">
                  <FileText className="size-8" aria-hidden />
                  <span className="line-clamp-2 text-xs break-all">{f.name}</span>
                </span>
              )}
            </a>
            {full && url && (
              <div className="flex divide-x divide-white/8 border-t border-white/8 text-sm">
                <a href={url} target="_blank" rel="noopener noreferrer" className="flex flex-1 items-center justify-center gap-1 py-2 font-medium text-ink-100 hover:bg-night-850">
                  <ExternalLink className="size-3.5" aria-hidden /> View
                </a>
                <a href={`${url}&download=${encodeURIComponent(f.name)}`} className="flex flex-1 items-center justify-center gap-1 py-2 font-medium text-ink-100 hover:bg-night-850">
                  <Download className="size-3.5" aria-hidden /> Save
                </a>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/** One child's book list, add-ons and cover choice. Used by customers and admins. */
export function ChildPanel({ child, urls, admin }: { child: OrderChild; urls: Record<string, string>; admin?: boolean }) {
  const design = siteConfig.coverDesigns.find((d) => d.id === child.cover_design);
  const plastic = siteConfig.plasticTypes.find((p) => p.id === child.plastic_type);
  const items = child.manual_items ?? [];
  const subjects = child.label_subjects?.length ? child.label_subjects : subjectsFromItems(items);
  const addons = child.stationery_addons?.items ?? [];
  return (
    <Panel>
      <div className="@container">
        <div className="grid gap-6 @md:grid-cols-[1fr_140px]">
        <div className="min-w-0">
          <h2 className="text-xl font-medium">{child.child_name}</h2>
          <dl className="mt-2">
            <Detail label="School">{child.school_name}</Detail>
            <Detail label="Grade / class">
              {child.grade}
              {child.class_section && ` ${child.class_section}`}
            </Detail>
            {child.index_number && <Detail label="Index no.">{child.index_number}</Detail>}
            <Detail label="Service">{child.service_type === 'full_package' ? 'Full package' : 'Covering only (customer’s books)'}</Detail>
            <Detail label="Cover">
              {design?.name}
              {child.cover_notes && <span className="block text-ink-200">{child.cover_notes}</span>}
            </Detail>
            <Detail label="Plastic">{plastic?.name}</Detail>
            <Detail label="Name cards">
              {cardThemeName(child.name_card)}
              {subjects.length > 0 && `, ${countCards(subjects)} card${countCards(subjects) > 1 ? 's' : ''}`}
              {subjects.length > 0 && <span className="block text-ink-200">{subjectSummary(subjects)}</span>}
              {admin && !subjects.length && <span className="block text-amber-200">No subjects given. Add them from the book list under Print name cards.</span>}
            </Detail>
            <Detail label="Subject line">{child.label_subject_mode === 'preprint' ? 'Printed' : 'Left blank'}</Detail>
          </dl>
        </div>
        <div className="mx-auto w-[140px] @md:mx-0">
          <CoverPreview
            design={child.cover_design}
            childName={child.child_name}
            school={child.school_name ?? ''}
            grade={child.grade ?? ''}
            classSection={child.class_section ?? ''}
            subject={subjects[0]?.name}
            nameCard={child.name_card}
            subjectMode={child.label_subject_mode}
            plastic={child.plastic_type}
            coverNotes={child.cover_notes ?? ''}
          />
        </div>
        </div>
      </div>

      {child.uploaded_files.length > 0 && (
        <div className="mt-5">
          <h3 className="mb-2 font-medium">Book list photos</h3>
          <FileGrid child={child} urls={urls} full={admin} />
        </div>
      )}

      {items.length > 0 && (
        <div className="mt-5">
          <h3 className="mb-2 font-medium">Typed items</h3>
          <table className="w-full text-left text-[0.95rem]">
            <thead className="text-sm text-ink-300">
              <tr>
                <th className="py-1.5 font-normal">Item</th>
                <th className="w-14 py-1.5 text-center font-normal">Qty</th>
                <th className="py-1.5 font-normal">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8">
              {items.map((m, i) => (
                <tr key={i}>
                  <td className="py-2 pr-2 text-white">{m.name}</td>
                  <td className="py-2 text-center">{m.qty}</td>
                  <td className="py-2 pl-2 text-ink-200">{m.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {(addons.length > 0 || child.stationery_addons?.notes) && (
        <div className="mt-5">
          <h3 className="mb-2 font-medium">Extra stationery</h3>
          {addons.length > 0 && (
            <ul className="flex flex-wrap gap-2">
              {addons.map((a) => (
                <li key={a} className="rounded-full bg-night-900 px-3 py-1 text-sm font-medium text-ink-100">
                  {a}
                </li>
              ))}
            </ul>
          )}
          {child.stationery_addons?.notes && <p className="mt-2 text-ink-200">{child.stationery_addons.notes}</p>}
        </div>
      )}
    </Panel>
  );
}
