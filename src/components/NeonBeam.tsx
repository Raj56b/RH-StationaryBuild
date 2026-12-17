import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../lib/curtain';

/**
 * A neon tube flush under the header (every page, mounted once in Layout, so it stays lit
 * across route changes) that switches on once and stays lit: it draws out from
 * the centre, flickers as it catches, then its light floods down in a soft arch. It waits
 * for the boot loader to lift (first visit) or the route curtain to open, so the switch-on
 * is seen. Styles: `.neon*` in index.css. Reduced motion: lit from the start.
 */
export function NeonBeam() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const on = () => el.classList.add('is-on');
    if (prefersReducedMotion()) {
      on();
      return;
    }
    let timer = 0;
    if (!document.getElementById('boot')) {
      // Arrived by a route change: the curtain is about to open.
      timer = window.setTimeout(on, 450);
      return () => {
        clearTimeout(timer);
      };
    }
    const watch = new MutationObserver(() => {
      if (document.getElementById('boot')) return;
      watch.disconnect();
      timer = window.setTimeout(on, 120);
    });
    watch.observe(document.body, { childList: true, subtree: true });
    return () => {
      watch.disconnect();
      clearTimeout(timer);
    };
  }, []);

  return (
    <div ref={ref} className="neon no-print" aria-hidden>
      <div className="neon-rig">
        <div className="neon-cone" />
        <div className="neon-halo" />
        <div className="neon-tube" />
      </div>
    </div>
  );
}
