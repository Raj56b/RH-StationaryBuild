import { siteConfig } from '../config/siteConfig';

/** A covered exercise book with a name label: the brand mark. */
export function BrandMark({ className = 'size-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <rect x="10" y="6" width="44" height="52" rx="5" fill="#B5875A" />
      <rect x="10" y="6" width="8" height="52" rx="3" fill="#1C2554" />
      <rect x="24" y="22" width="24" height="14" rx="3" fill="#fff" />
      <rect x="27" y="27" width="18" height="2.5" rx="1.2" fill="#1C2554" />
      <rect x="27" y="31" width="11" height="2" rx="1" fill="#8E98C9" />
    </svg>
  );
}

export function BrandName({ className }: { className?: string }) {
  return (
    <span className={`flex items-center gap-2.5 font-display text-xl font-extrabold tracking-tight text-ink-800 ${className ?? ''}`}>
      <BrandMark />
      {siteConfig.businessName}
    </span>
  );
}
