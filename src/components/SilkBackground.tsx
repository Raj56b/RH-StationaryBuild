import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../lib/curtain';

/*
 * Cinematic silk light behind the home page.
 * - Ribbons: bundles of thin threads that twist and fold; additive blending makes them glow
 *   where they cross. Each sits at a depth: far ones are soft and out of focus and move less
 *   with the scroll, near ones are sharp and move more (parallax).
 * - Scrolling is the camera: it sweeps the ribbons, pushes in slightly, and fast scrolls stir
 *   them. At rest they drift slowly. On load they sweep in.
 * - Lens: a hot spot with an anamorphic streak, drifting bokeh specks, and a vignette.
 *   Film grain is a CSS layer on top (.silk-grain).
 * Reduced motion: one still frame.
 */

type Rgb = readonly [number, number, number];

interface Ribbon {
  /** 0 = far (soft, slow), 1 = near (sharp, fast). */
  depth: number;
  /** Centre as a fraction of the viewport. */
  cx: number;
  cy: number;
  /** Axis angle in radians (negative tilts up to the right). */
  angle: number;
  /** Length as a multiple of the viewport diagonal. */
  length: number;
  /** Wave height and bundle width as fractions of the shorter viewport side. */
  amp: number;
  width: number;
  /** Waves and folds along the ribbon. */
  freq: number;
  twist: number;
  phase: number;
  /** How far one full page scroll turns the ribbon's phase, and how far it slides it. */
  scrollPhase: number;
  scrollShift: number;
  drift: number;
  threads: number;
  from: Rgb;
  to: Rgb;
  strength: number;
}

const violet: Rgb = [166, 108, 245];
const pink: Rgb = [224, 90, 156];
const teal: Rgb = [63, 213, 196];
const indigo: Rgb = [110, 125, 240];
const pale: Rgb = [220, 226, 255];

// Far to near: drawn in this order.
const ribbons: Ribbon[] = [
  { depth: 0.1, cx: 0.4, cy: 0.35, angle: -0.2, length: 1.7, amp: 0.22, width: 0.34, freq: 0.6, twist: 1.1, phase: 5.3, scrollPhase: 3, scrollShift: 0.3, drift: 0.03, threads: 12, from: indigo, to: teal, strength: 0.75 },
  { depth: 0.55, cx: 0.45, cy: 0.62, angle: -0.3, length: 1.6, amp: 0.2, width: 0.15, freq: 0.7, twist: 1.2, phase: 2.1, scrollPhase: -5, scrollShift: 0.6, drift: -0.05, threads: 34, from: teal, to: indigo, strength: 0.85 },
  { depth: 0.8, cx: 0.55, cy: 0.5, angle: -0.42, length: 1.5, amp: 0.16, width: 0.2, freq: 0.9, twist: 1.6, phase: 0, scrollPhase: 7, scrollShift: 0.8, drift: 0.07, threads: 42, from: violet, to: pink, strength: 1 },
  { depth: 1, cx: 0.62, cy: 0.42, angle: -0.55, length: 1.4, amp: 0.1, width: 0.07, freq: 1.3, twist: 2.2, phase: 4.2, scrollPhase: 9, scrollShift: 1, drift: 0.09, threads: 18, from: pale, to: violet, strength: 0.75 },
];

/** Bokeh specks: fixed pseudo-random layout so every visit looks the same. */
const specks = Array.from({ length: 22 }, (_, i) => {
  const r = (n: number) => {
    const x = Math.sin(i * 127.1 + n * 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
  return { x: r(1), y: r(2), size: 0.012 + r(3) * 0.05, depth: 0.2 + r(4) * 0.8, tint: r(5), twinkle: r(6) * 6.28 };
});

const rgba = (c: Rgb, a: number) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const easeOut = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);

export function SilkBackground() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const still = prefersReducedMotion();
    const phone = window.matchMedia('(max-width: 640px)').matches;

    let w = 0;
    let h = 0;
    let scale = 1;
    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      // Below device resolution on purpose: the light is meant to be soft.
      scale = Math.min(window.devicePixelRatio || 1, 2) * (phone ? 0.8 : 0.7);
      canvas.width = Math.round(w * scale);
      canvas.height = Math.round(h * scale);
    };

    const progress = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      return max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    };

    const draw = (p: number, time: number, energy: number, intro: number) => {
      const short = Math.min(w, h);
      const diag = Math.hypot(w, h);
      const steps = phone ? 44 : 64;

      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, w, h);

      // Camera: a slow push-in as the page scrolls, plus the opening pull-back.
      const zoom = 1 + p * 0.14 + (1 - intro) * 0.12;
      ctx.translate(w / 2, h / 2);
      ctx.scale(zoom, zoom);
      ctx.translate(-w / 2, -h / 2);
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';

      // Bokeh: soft discs with a brighter rim, rising at their own depth.
      for (const s of specks.slice(0, phone ? 12 : specks.length)) {
        const y = (((s.y - p * s.depth * 1.4 - time * 0.004 * s.depth) % 1.2) + 1.2) % 1.2 - 0.1;
        const x = s.x + Math.sin(time * 0.05 + s.twinkle) * 0.01;
        const r = short * s.size * (1.4 - s.depth * 0.6);
        const a = (0.05 + 0.07 * (0.5 + 0.5 * Math.sin(time * 0.6 + s.twinkle))) * intro;
        const c = s.tint < 0.4 ? violet : s.tint < 0.7 ? teal : pale;
        const g = ctx.createRadialGradient(x * w, y * h, 0, x * w, y * h, r);
        g.addColorStop(0, rgba(c, a * 0.5));
        g.addColorStop(0.8, rgba(c, a));
        g.addColorStop(1, rgba(c, 0));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x * w, y * h, r, 0, Math.PI * 2);
        ctx.fill();
      }

      for (const r of ribbons) {
        const ph = r.phase + p * r.scrollPhase + time * r.drift + (1 - intro) * -2.5;
        const angle = r.angle + Math.sin(p * Math.PI) * 0.18 * r.depth;
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);
        const cx = w * r.cx + Math.sin(p * Math.PI * 2 + r.phase) * w * r.scrollShift * 0.12;
        const cy = h * r.cy - (p - 0.3) * h * r.scrollShift * 0.35;
        const len = diag * r.length;
        const amp = short * r.amp * (1 + energy * (0.4 + r.depth));
        const width = short * r.width * (phone ? 1.25 : 1);
        const threads = phone ? Math.ceil(r.threads * 0.7) : r.threads;
        const focus = r.depth; // out of focus = wider, fainter threads
        const fade = r.strength * intro * (phone ? 0.85 : 1);

        // Colour runs along the ribbon and fades out at both ends.
        const x0 = cx - (cos * len) / 2;
        const y0 = cy - (sin * len) / 2;
        const grad = ctx.createLinearGradient(x0, y0, x0 + cos * len, y0 + sin * len);
        grad.addColorStop(0, rgba(r.from, 0));
        grad.addColorStop(0.28, rgba(r.from, 1));
        grad.addColorStop(0.5, rgba(pale, 1));
        grad.addColorStop(0.72, rgba(r.to, 1));
        grad.addColorStop(1, rgba(r.to, 0));
        ctx.strokeStyle = grad;

        const point = (u: number, t: number, i: number) => {
          const s = (u - 0.5) * len;
          const a = u * Math.PI * 2;
          const wave = amp * (0.62 * Math.sin(a * r.freq + ph) + 0.38 * Math.sin(a * r.freq * 1.73 - ph * 0.8 + 1.3));
          // Signed width: where it passes zero the threads cross, like a fold in silk.
          const fold = width * Math.sin(u * Math.PI * r.twist + ph * 0.6);
          const ripple = width * 0.06 * Math.sin(a * 3 + i * 0.7 + ph);
          const off = wave + t * fold + ripple;
          return [cx + s * cos - off * sin, cy + s * sin + off * cos] as const;
        };
        const line = (t: number, i: number) => {
          ctx.beginPath();
          for (let k = 0; k <= steps; k++) {
            const [x, y] = point(k / steps, t, i);
            if (k === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        };

        // Haze, a brighter band, and (in focus only) a hot filament down the middle.
        const passes: [number, number][] = [
          [width * 1.1, 0.06],
          [width * 0.35, 0.09],
        ];
        if (focus > 0.5) passes.push([2.2, 0.45 * focus]);
        for (const [lw, alpha] of passes) {
          ctx.globalAlpha = alpha * fade;
          ctx.lineWidth = lw;
          line(0, 0);
        }

        // Threads: brighter at the edges of the bundle, as light catches a fold.
        ctx.lineWidth = (phone ? 1.1 : 0.9) + (1 - focus) * 7;
        for (let i = 0; i < threads; i++) {
          const t = i / (threads - 1) - 0.5;
          const edge = Math.abs(t * 2);
          ctx.globalAlpha = (0.1 + 0.34 * edge * edge) * fade * (0.25 + 0.75 * focus);
          line(t, i);
        }
      }

      // Hot spot where the light gathers, with an anamorphic streak through it.
      const bx = w * (0.58 + Math.sin(p * Math.PI * 1.5 + time * 0.05) * 0.18);
      const by = h * (0.48 + Math.cos(p * Math.PI * 1.2) * 0.12);
      const br = short * (phone ? 0.5 : 0.42);
      const pulse = 0.9 + 0.1 * Math.sin(time * 0.8);
      ctx.globalAlpha = intro * pulse;
      const bloom = ctx.createRadialGradient(bx, by, 0, bx, by, br);
      bloom.addColorStop(0, 'rgba(245,235,255,0.3)');
      bloom.addColorStop(0.3, 'rgba(166,108,245,0.16)');
      bloom.addColorStop(1, 'rgba(166,108,245,0)');
      ctx.fillStyle = bloom;
      ctx.fillRect(0, 0, w, h);

      ctx.save();
      ctx.translate(bx, by);
      ctx.scale(1, 0.035);
      const streakR = w * 0.75;
      const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, streakR);
      halo.addColorStop(0, 'rgba(190,220,255,0.35)');
      halo.addColorStop(0.4, 'rgba(110,125,240,0.12)');
      halo.addColorStop(1, 'rgba(110,125,240,0)');
      ctx.fillStyle = halo;
      ctx.fillRect(-streakR, -streakR, streakR * 2, streakR * 2);
      ctx.restore();
      const core = ctx.createLinearGradient(bx - w * 0.45, 0, bx + w * 0.45, 0);
      core.addColorStop(0, 'rgba(200,225,255,0)');
      core.addColorStop(0.5, 'rgba(235,245,255,0.55)');
      core.addColorStop(1, 'rgba(200,225,255,0)');
      ctx.fillStyle = core;
      ctx.fillRect(bx - w * 0.45, by - 0.75, w * 0.9, 1.5);

      // Vignette: darken the edges of the frame (screen space, not zoomed).
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      const vig = ctx.createRadialGradient(w / 2, h * 0.48, short * 0.35, w / 2, h * 0.48, diag * 0.62);
      vig.addColorStop(0, 'rgba(5,6,13,0)');
      vig.addColorStop(1, 'rgba(5,6,13,0.85)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
    };

    resize();

    if (still) {
      const once = () => {
        resize();
        draw(0.15, 0, 0, 1);
      };
      once();
      canvas.classList.add('is-on');
      window.addEventListener('resize', once);
      return () => {
        window.removeEventListener('resize', once);
      };
    }

    let p = progress();
    let energy = 0;
    let frame = 0;
    let last = 0;
    let shown = false;
    const start = performance.now();
    const introMs = 2600;

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const target = progress();
      const gap = target - p;
      p += gap * 0.07;
      energy += (Math.min(Math.abs(gap) * 14, 0.55) - energy) * 0.06;
      const intro = easeOut((now - start) / introMs);
      const moving = intro < 1 || Math.abs(gap) > 0.0004 || energy > 0.01;
      // Full rate while anything moves; about 30 fps for the slow drift at rest.
      if (!moving && now - last < 32) return;
      last = now;
      draw(p, (now - start) / 1000, energy, intro);
      if (!shown) {
        canvas.classList.add('is-on');
        shown = true;
      }
    };
    frame = requestAnimationFrame(tick);
    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <>
      <canvas ref={ref} aria-hidden className="silk-bg no-print" />
      <div aria-hidden className="silk-grain no-print" />
    </>
  );
}
