/**
 * Liquid-glass refraction for `.glass` cards: the background bends along each card's rounded
 * edge, as through the thick rim of a glass slab. Self-contained (no app imports).
 *
 * How: each card gets its own SVG filter, used as its `backdrop-filter`. The filter blurs the
 * backdrop, then moves its pixels with a displacement map drawn for that card's exact size and
 * corner radius: zero in the middle, pulling the picture inwards near the edge (strongest right at
 * the rim), so the edge shows a stretched, bent copy of what is behind, like a lens.
 *
 * Only Chromium supports SVG filters in backdrop-filter, so it runs there, on desktop-sized
 * screens with a fine pointer, and not with reduced motion or reduced transparency. Everywhere
 * else the card keeps its CSS frosted glass.
 */

export interface LiquidGlassOptions {
  /** Width of the refracting rim, in px. */
  bevel?: number;
  /** How far the rim pulls the picture, in px (the map's full swing; half of it at most). */
  strength?: number;
  /** Blur of the backdrop before it is bent, in px. */
  blur?: number;
  /** Colour saturation of what shows through. */
  saturate?: number;
  /** CSS filter functions appended after the refraction, e.g. 'brightness(0.9)'. */
  after?: string;
}

const NS = 'http://www.w3.org/2000/svg';
let uid = 0;

export function liquidGlassSupported(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  const brands = (navigator as Navigator & { userAgentData?: { brands?: { brand: string }[] } }).userAgentData?.brands;
  const chromium = !!brands?.some((b) => b.brand === 'Chromium');
  const mq = (q: string) => !!window.matchMedia?.(q).matches;
  return (
    chromium &&
    mq('(hover: hover) and (pointer: fine) and (min-width: 768px)') &&
    !mq('(prefers-reduced-motion: reduce)') &&
    !mq('(prefers-reduced-transparency: reduce)')
  );
}

/** Displacement map for a w×h box with corner radius r: R/G = 0.5 + inward pull. */
function drawMap(w: number, h: number, r: number, bevel: number): string {
  const k = 0.5; // map resolution (the filter stretches it back up)
  // Drawn with a margin, then blurred and cropped: the blur smooths the seam where the pull turns
  // from one edge to the next inside a corner, and the margin keeps the rim at full strength.
  const pad = Math.round(bevel * 0.5);
  const mw = Math.max(2, Math.round((w + pad * 2) * k));
  const mh = Math.max(2, Math.round((h + pad * 2) * k));
  const c = document.createElement('canvas');
  c.width = mw;
  c.height = mh;
  const ctx = c.getContext('2d')!;
  const img = ctx.createImageData(mw, mh);
  const d = img.data;
  const hx = w / 2;
  const hy = h / 2;
  const rr = Math.min(r, hx, hy);
  for (let j = 0; j < mh; j++) {
    const py = (j + 0.5) / k - pad - hy;
    for (let i = 0; i < mw; i++) {
      const px = (i + 0.5) / k - pad - hx;
      // Rounded-box distance (negative inside) and the outward normal.
      const qx = Math.abs(px) - (hx - rr);
      const qy = Math.abs(py) - (hy - rr);
      let dist: number;
      let nx: number;
      let ny: number;
      if (qx > 0 && qy > 0) {
        const l = Math.hypot(qx, qy) || 1;
        dist = l - rr;
        nx = (qx / l) * Math.sign(px);
        ny = (qy / l) * Math.sign(py);
      } else if (qx > qy) {
        dist = qx - rr;
        nx = Math.sign(px);
        ny = 0;
      } else {
        dist = qy - rr;
        nx = 0;
        ny = Math.sign(py);
      }
      const t = Math.min(1, Math.max(0, -dist / bevel)); // 0 at the rim, 1 past the bevel
      const m = Math.pow(1 - t, 2.2);
      const o = (j * mw + i) * 4;
      // Sample from further inside: the inward direction is minus the outward normal.
      d[o] = Math.round(127.5 - nx * m * 127.5);
      d[o + 1] = Math.round(127.5 - ny * m * 127.5);
      d[o + 2] = 128;
      d[o + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const out = document.createElement('canvas');
  out.width = Math.max(2, Math.round(w * k));
  out.height = Math.max(2, Math.round(h * k));
  const octx = out.getContext('2d')!;
  octx.filter = `blur(${Math.max(1, bevel * k * 0.22).toFixed(1)}px)`;
  octx.drawImage(c, -pad * k, -pad * k);
  return out.toDataURL('image/png');
}

/**
 * Give every element matching `selector` inside `root` a refracting backdrop. Returns a cleanup
 * function that removes the filters and restores the CSS glass.
 */
export function applyLiquidGlass(root: ParentNode, selector = '.glass', opts: LiquidGlassOptions = {}): () => void {
  if (!liquidGlassSupported()) return () => {};
  const { bevel = 24, strength = 64, blur = 12, saturate = 1.7, after = 'brightness(0.9)' } = opts;

  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('width', '0');
  svg.setAttribute('height', '0');
  svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
  document.body.appendChild(svg);

  const els = Array.from(root.querySelectorAll<HTMLElement>(selector));
  const timers = new Map<HTMLElement, number>();
  const sizes = new Map<HTMLElement, string>();

  const build = (el: HTMLElement) => {
    const w = Math.round(el.offsetWidth);
    const h = Math.round(el.offsetHeight);
    if (w < 8 || h < 8) return;
    const key = `${w}x${h}`;
    if (sizes.get(el) === key) return;
    sizes.set(el, key);
    const r = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
    let id = el.dataset.lgId;
    if (!id) {
      id = `lg-${++uid}`;
      el.dataset.lgId = id;
    }
    svg.querySelector(`#${id}`)?.remove();
    const f = document.createElementNS(NS, 'filter');
    f.setAttribute('id', id);
    f.setAttribute('x', '0');
    f.setAttribute('y', '0');
    f.setAttribute('width', String(w));
    f.setAttribute('height', String(h));
    f.setAttribute('filterUnits', 'userSpaceOnUse');
    f.setAttribute('primitiveUnits', 'userSpaceOnUse');
    f.setAttribute('color-interpolation-filters', 'sRGB');
    f.innerHTML =
      `<feGaussianBlur in="SourceGraphic" stdDeviation="${blur}" edgeMode="duplicate" result="b"/>` +
      `<feImage href="${drawMap(w, h, r, bevel)}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="m"/>` +
      `<feDisplacementMap in="b" in2="m" scale="${strength}" xChannelSelector="R" yChannelSelector="G" result="d"/>` +
      `<feColorMatrix in="d" type="saturate" values="${saturate}"/>`;
    svg.appendChild(f);
    const value = `url(#${id}) ${after}`;
    el.style.setProperty('backdrop-filter', value);
    el.style.setProperty('-webkit-backdrop-filter', value);
    el.classList.add('glass-refract');
  };

  const ro = new ResizeObserver((entries) => {
    for (const e of entries) {
      const el = e.target as HTMLElement;
      clearTimeout(timers.get(el));
      timers.set(el, window.setTimeout(() => build(el), 120));
    }
  });
  els.forEach((el) => {
    build(el);
    ro.observe(el);
  });

  return () => {
    ro.disconnect();
    timers.forEach((t) => clearTimeout(t));
    els.forEach((el) => {
      el.style.removeProperty('backdrop-filter');
      el.style.removeProperty('-webkit-backdrop-filter');
      el.classList.remove('glass-refract');
      delete el.dataset.lgId;
    });
    svg.remove();
  };
}

/**
 * The glow inside each glass card's rim: adds `<span class="glass-light"><span></span></span>`
 * (styled in CSS: an arc of colour in a soft band inside the edge) and runs it through an SVG
 * noise filter so its inner edge hangs in uneven drips, like liquid light. Works in every browser
 * (where SVG filters on HTML aren't supported, the glow is simply smooth). Three seeds, so
 * neighbouring cards don't drip alike. Returns a cleanup function.
 */
export function applyGlassLight(root: ParentNode, selector = '.glass'): () => void {
  if (typeof document === 'undefined') return () => {};
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('width', '0');
  svg.setAttribute('height', '0');
  svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
  const ids = [3, 11, 27].map((seed, i) => {
    const id = `glass-drip-${++uid}-${i}`;
    // Noise that changes fast across and slowly downwards: light is pulled up to 15px up or down
    // (red) and a little sideways (green), so the glow band's inner edge drips, at the top and the bottom.
    svg.insertAdjacentHTML(
      'beforeend',
      `<filter id="${id}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">` +
        `<feTurbulence type="fractalNoise" baseFrequency="0.045 0.012" numOctaves="2" seed="${seed}" result="n"/>` +
        `<feComponentTransfer in="n" result="m"><feFuncR type="linear" slope="1" intercept="0"/><feFuncG type="linear" slope="0.25" intercept="0.375"/></feComponentTransfer>` +
        `<feDisplacementMap in="SourceGraphic" in2="m" scale="30" xChannelSelector="G" yChannelSelector="R"/>` +
        `</filter>`,
    );
    return id;
  });
  document.body.appendChild(svg);

  const added: HTMLElement[] = [];
  root.querySelectorAll<HTMLElement>(selector).forEach((el, i) => {
    if (el.querySelector(':scope > .glass-light')) return;
    const light = document.createElement('span');
    light.className = 'glass-light';
    light.setAttribute('aria-hidden', 'true');
    light.style.filter = `url(#${ids[i % ids.length]})`;
    const r = getComputedStyle(el).borderTopLeftRadius;
    if (r) light.style.setProperty('--glass-r', r);
    light.appendChild(document.createElement('span'));
    // Aurora rays above it (pure CSS; no filter, so its animation stays on the compositor).
    const aurora = document.createElement('span');
    aurora.className = 'glass-aurora';
    aurora.setAttribute('aria-hidden', 'true');
    aurora.append(document.createElement('span'), document.createElement('span'));
    el.prepend(light, aurora);
    added.push(light, aurora);
  });

  return () => {
    added.forEach((l) => l.remove());
    svg.remove();
  };
}
