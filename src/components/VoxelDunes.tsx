import { useEffect, useRef, type CSSProperties } from 'react';
import {
  BufferAttribute,
  BufferGeometry,
  DepthTexture,
  Mesh,
  NormalBlending,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  Vector4,
  WebGLRenderer,
  WebGLRenderTarget,
} from 'three';

/*
 * VoxelDunes: a cinematic field of voxel dunes for a page background (React + Three.js).
 * One self-contained file: copy it into any React 18+ project and `npm i three`.
 *
 *   import VoxelDunes from './VoxelDunes';
 *   <VoxelDunes />                          // fixed, full screen, behind the page
 *   <VoxelDunes fixed={false} />            // fills its positioned parent (e.g. a hero)
 *   <VoxelDunes color="#0ea5e9" accentColor="#bae6fd" backgroundColor="#030712" />
 *
 * With the default z-index -1, give the page wrapper `isolation: isolate` (Tailwind:
 * `isolate`) so a solid body background doesn't paint over it. Colours are #rrggbb. Props
 * are read once, when it mounts, except `dim` (animated): change `key` to rebuild.
 *
 * How it works: a low, long-lens camera looks across a rolling surface. The voxels are a
 * pattern of small squares worked out per pixel and filtered to the pixel's footprint, so
 * near squares are crisp and far dunes go smooth; a second pass adds depth of field. Crests
 * catch a lilac light from behind, troughs fall into shadow, haze and a glowing arc sit on
 * the horizon. Scrolling flies forward over the field; the camera follows the mouse a little;
 * moving the mouse leaves a wake and a click (not on a link or button) drops a ripple; on
 * load the light comes up from the horizon. Phones get a lighter mesh; it stops while the
 * tab is hidden or it is off screen; reduced motion: one still frame. Without WebGL a CSS
 * gradient sky shows instead.
 */

export interface VoxelDunesProps {
  /** Field colour in the troughs and the distance. */
  color?: string;
  /** Colour the crests and the horizon light up in. */
  accentColor?: string;
  /** Sky and shadow colour. */
  backgroundColor?: string;
  /** More voxels (finer pixels) above 1. */
  density?: number;
  /** Size of each voxel as a share of the grid spacing. */
  voxelSize?: number;
  /** Corner rounding, 0 (square) to 1 (round). */
  roundness?: number;
  /** Height of the far edge of the field, as a fraction of the screen from the top. */
  horizon?: number;
  /** How much the field curves away at the sides. */
  curvature?: number;
  waveHeight?: number;
  /** Lower values give a choppier surface. */
  waveLength?: number;
  /** How fast the waves roll in. */
  speed?: number;
  /** Smaller crossing waves riding on the swell. */
  turbulence?: number;
  brightness?: number;
  /** Light along the horizon. */
  glow?: number;
  /** Atmosphere towards the horizon. */
  haze?: number;
  /** Soft glow around the brightest voxels. */
  bloom?: number;
  /** Distance in sharp focus, 0 (nearest voxels) to 1 (horizon). */
  focus?: number;
  /** Depth of field: higher softens voxels away from the focus. */
  aperture?: number;
  /** Strength of the pointer wake and click ripples. */
  ripples?: number;
  interactive?: boolean;
  intro?: boolean;
  /** Overall strength, 0 to 1. Animated when it changes (e.g. dimmer behind forms). */
  dim?: number;
  /** Fixed and full screen (default), or absolute, filling the nearest positioned parent. */
  fixed?: boolean;
  zIndex?: number;
  /** Film grain over the field, 0 to 1. */
  grain?: number;
  vignette?: boolean;
  className?: string;
  style?: CSSProperties;
}

const DEFAULTS: Required<Omit<VoxelDunesProps, 'className' | 'style'>> = {
  color: '#5227FF',
  accentColor: '#B19EEF',
  backgroundColor: '#07060d',
  density: 1,
  voxelSize: 0.55,
  roundness: 0.45,
  horizon: 0.56,
  curvature: 0.5,
  waveHeight: 1,
  waveLength: 1,
  speed: 0.35,
  turbulence: 0.4,
  brightness: 1,
  glow: 1,
  haze: 0.7,
  bloom: 0.25,
  focus: 0.25,
  aperture: 0.35,
  ripples: 1,
  interactive: true,
  intro: true,
  dim: 1,
  fixed: true,
  zIndex: -1,
  grain: 0.25,
  vignette: true,
};

// The only CSS it needs (grain jitter and the fade-in), added to the page once.
const STYLE_ID = 'voxel-dunes-css';
const NOISE =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 1.4 -0.2'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";
const CSS = `
.vd-fixed { position: fixed; top: 0; left: 0; right: 0; height: 100vh; height: 100lvh; }
.vd-layer { opacity: 0; transition: opacity 1.6s cubic-bezier(0.16, 1, 0.3, 1); }
.vd-root.is-on .vd-layer { opacity: 1; }
.vd-grain { background: ${NOISE}; animation: vd-grain 0.9s steps(6) infinite; }
@keyframes vd-grain {
  0% { transform: translate(0, 0); } 20% { transform: translate(-3%, 2%); }
  40% { transform: translate(2%, -4%); } 60% { transform: translate(-4%, -1%); }
  80% { transform: translate(3%, 3%); } 100% { transform: translate(-1%, 1%); }
}
@media (prefers-reduced-motion: reduce) { .vd-grain { animation: none; } .vd-layer { transition: none; } }
`;
const addStyles = () => {
  if (typeof document === 'undefined' || document.getElementById(STYLE_ID)) return;
  const el = document.createElement('style');
  el.id = STYLE_ID;
  el.textContent = CSS;
  document.head.appendChild(el);
};
const fill: CSSProperties = { position: 'absolute', inset: 0 };

// A long lens from further back: distance is compressed, so the voxels shrink slowly towards
// the horizon and the mounds stack up in rows, as in a telephoto shot.
const DEPTH = 52; // how far the field runs (world units)
const NEAR = 5; // first row, below the bottom of the frame
const FOV = 22; // vertical
const CAM_H = 2.4; // camera height above the mean surface
const RIPPLES = 8;

const hex = (h: string) => {
  const n = parseInt(h.slice(1), 16);
  return new Vector3(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
};

/* Shared by both shaders, so the surface the vertices sit on and the one the pixels light
   are the same. p = (x, distance into the field). */
const surfaceGlsl = /* glsl */ `
uniform float uTime;
uniform float uWaveH;
uniform float uWaveLen;
uniform float uTurb;
uniform float uRipStrength;
uniform vec4 uRip[${RIPPLES}];

float swell(vec2 p, float t) {
  p *= vec2(1.05, 0.64) / uWaveLen; // narrower across than deep: more mounds side by side
  p.x += t * 0.18; // a slow sideways drift: the dunes roll in on a slight diagonal
  // Rows of rounded mounds rolling towards the camera: a swell broken up across the view
  // into lumps, with two crossing waves so no two mounds are alike.
  float rows = sin(p.y * 1.3 + 0.6 * sin(p.x * 0.3 + 1.3) + t);
  float lumps = 0.45 + 0.55 * sin(p.x * 0.95 + 1.1 * sin(p.y * 0.45) + t * 0.3);
  float h = 0.62 * rows * lumps
          + 0.24 * sin(p.x * 0.62 + p.y * 0.71 + t * 0.7 + 2.1)
          + 0.18 * sin(-p.x * 0.55 + p.y * 0.97 + t * 0.85 + 4.0);
  h += uTurb * (0.3 * sin(p.x * 0.86 + p.y * 0.6 + t * 1.3)
              + 0.22 * sin(-p.x * 0.67 + p.y * 1.3 + t * 1.7 + 1.0));
  return h * uWaveH * 0.55;
}

// Rings spreading out from where the pointer touched the field.
float ripple(vec2 p) {
  float h = 0.0;
  for (int i = 0; i < ${RIPPLES}; i++) {
    vec4 r = uRip[i]; // x, distance, age (s), strength
    if (r.w <= 0.0) continue;
    float d = length(p - r.xy);
    float k = d - r.z * 2.4;
    h += r.w * 0.2 * sin(k * 3.4) * exp(-k * k * 0.5) * exp(-r.z * 0.85) / (1.0 + d * 0.35);
  }
  return h * uRipStrength;
}

float surface(vec2 p) {
  return swell(p, uTime) + ripple(p);
}
`;

const fieldVertex = /* glsl */ `
${surfaceGlsl}
uniform float uTravel;
uniform float uCurve;
varying vec2 vP;
varying float vS;
varying float vDepth;

void main() {
  float s = position.z;
  vec2 p = vec2(position.x, s + uTravel);
  float h = surface(p);
  // The ground falls away towards the horizon and at the sides, like a planet's limb.
  float drop = uCurve * (s * s * 0.0016 + position.x * position.x * 0.011);
  vec4 mv = modelViewMatrix * vec4(position.x, h - drop, -s, 1.0);
  gl_Position = projectionMatrix * mv;
  vP = p;
  vS = s;
  vDepth = -mv.z;
}
`;

const fieldFragment = /* glsl */ `
precision highp float;
${surfaceGlsl}
uniform vec3 uColor;
uniform vec3 uAccent;
uniform vec3 uBg;
uniform float uAmp;
uniform float uSpacing;
uniform float uStretch;
uniform float uVoxel;
uniform float uRound;
uniform float uBright;
uniform float uVoxBright;
uniform float uGlow;
uniform float uHaze;
uniform float uBloom;
uniform float uFocusDepth;
uniform float uAperture;
uniform float uDepth;
uniform float uReveal;
uniform float uRevealEdge;
varying vec2 vP;
varying float vS;
varying float vDepth;

// Box-filtered pulse train: share of [x - w/2, x + w/2] covered by pulses of width d centred
// in each cell. Exact at any filter width, so the pattern fades to its average, not to noise.
float pulseInt(float x, float d) { return floor(x) * d + clamp(fract(x) - 0.5 + 0.5 * d, 0.0, d); }
float pulse(float x, float w, float d) { return (pulseInt(x + 0.5 * w, d) - pulseInt(x - 0.5 * w, d)) / w; }

void main() {
  // Lighting from the surface itself.
  float e = 0.04;
  float h = surface(vP);
  float hx = (surface(vP + vec2(e, 0.0)) - h) / e;
  float hs = (surface(vP + vec2(0.0, e)) - h) / e;
  vec3 n = normalize(vec3(-hx, 1.0, hs));
  // Light from high behind the dunes: tops and far-facing slopes lit, faces towards you dark.
  float diff = clamp(dot(n, normalize(vec3(0.12, 0.8, -0.75))), 0.0, 1.0);
  float crest = smoothstep(-0.4, 0.85, h / uAmp);
  float lit = (0.1 + 0.9 * crest) * (0.25 + 0.95 * diff * diff);

  vec3 shade = mix(uBg + uColor * 0.04, uColor * 0.78, smoothstep(0.03, 0.45, lit));
  shade = mix(shade, uAccent, smoothstep(0.35, 0.75, lit));
  // The very tops of the crests: a brighter lilac, close to white where the light is strongest.
  float tip = smoothstep(0.3, 0.9, crest) * smoothstep(0.25, 0.85, diff);
  // Softer on the nearest dunes, which sit right behind the page copy.
  tip *= mix(0.45, 1.0, smoothstep(${(NEAR + 2).toFixed(1)}, ${(NEAR + 11).toFixed(1)}, vS));
  lit *= mix(0.8, 1.0, smoothstep(${(NEAR + 2).toFixed(1)}, ${(NEAR + 11).toFixed(1)}, vS));
  shade = mix(shade, uAccent * 1.05, tip * 0.8);
  // Voxels cover only part of the ground, so each one is a little brighter than the light on it.
  vec3 voxel = shade * 1.2 * uVoxBright;

  // Voxels: squares lying on the ground, filtered to this pixel's footprint plus the depth of
  // field blur (both in cells).
  // Rows are spaced further apart than columns to make up for the low viewing angle, so each
  // voxel reads as a square on screen rather than a flat sliver.
  vec2 cell = vP / vec2(uSpacing, uSpacing * uStretch);
  vec2 w = fwidth(cell);
  float blur = uAperture * (max(vDepth - uFocusDepth, 0.0) * 0.1 + max(uFocusDepth - vDepth, 0.0) * 0.03);
  // A slightly wide filter keeps the fine middle distance free of moire.
  vec2 ww = max(w * 1.25 + blur, vec2(1e-4));
  float cov = pulse(cell.x, ww.x, uVoxel) * pulse(cell.y, ww.y, uVoxel);
  // Sharp and close: round the corners a little.
  float sharp = smoothstep(0.55, 0.2, max(ww.x, ww.y));
  if (sharp > 0.0) {
    vec2 f = (fract(cell) - 0.5) / ww;
    vec2 half_ = vec2(0.5 * uVoxel) / ww;
    float r = uRound * 0.5 * uVoxel / max(ww.x, ww.y);
    vec2 q = abs(f) - half_ + r;
    float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
    cov = mix(cov, clamp(0.5 - d, 0.0, 1.0), sharp);
  }
  // Where cells get smaller than a pixel, settle on their average instead of beating.
  cov = mix(cov, uVoxel * uVoxel, smoothstep(0.3, 0.75, max(ww.x, ww.y)));

  vec3 gap = uBg + shade * 0.05;
  vec3 col = mix(gap, voxel, cov);
  // Bloom: the brightest voxels light the gaps around them.
  col += mix(voxel, uAccent, 0.5) * uBloom * 0.8 * smoothstep(0.35, 0.95, lit);
  col += uAccent * uBloom * 0.5 * tip * tip;

  // Haze towards the horizon; the far crests still glow through it.
  // It thickens quickly past the middle distance, so the far mounds lose their outlines.
  float fog = uHaze * 1.15 * smoothstep(uDepth * 0.2, uDepth * 0.85, vDepth);
  vec3 hazeCol = mix(uBg, uColor, 0.28) + uAccent * (0.65 * lit + 0.45 * tip);
  col = mix(col, hazeCol, fog);
  // The far edge of the field reads as a glowing arc.
  col += uAccent * uGlow * 0.08 * smoothstep(uDepth * 0.5, uDepth, vDepth) * (0.35 + crest);

  // The nearest rows sit a little darker, behind the copy at the bottom of the screen.
  col *= mix(0.62, 1.0, smoothstep(${NEAR.toFixed(1)}, ${(NEAR + 9).toFixed(1)}, vS));
  // Intro: light comes up from the horizon towards you, with a brighter front.
  col *= smoothstep(uReveal, uReveal + 3.0, vS);
  col += uAccent * uRevealEdge * 0.4 * exp(-abs(vS - uReveal - 1.5) * 1.1) * (0.3 + lit);

  float alpha = smoothstep(uDepth, uDepth * 0.84, vS);
  gl_FragColor = vec4(col * uBright, alpha);
}
`;

const skyVertex = /* glsl */ `
void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

const skyFragment = /* glsl */ `
uniform vec2 uRes;
uniform float uHorizon;
uniform float uBright;
uniform float uGlow;
uniform float uHaze;
uniform vec3 uBg;
uniform vec3 uColor;
uniform vec3 uAccent;
void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  float above = max(uv.y - uHorizon, 0.0);
  float x = (uv.x - 0.5) * 2.0;
  float centre = 1.0 - 0.35 * x * x;
  // Dark sky; a wide violet glow rising off the horizon, a tighter lilac line of haze on it.
  vec3 col = uBg;
  col += uColor * 0.2 * uGlow * exp(-above * 5.0) * centre;
  col += uAccent * 0.1 * uHaze * exp(-above * 22.0) * centre;
  gl_FragColor = vec4(mix(uBg, col, uBright), 1.0);
}
`;

/* Depth of field, as a second pass over the rendered frame. Each pixel's blur grows with its
   distance past the focus; it gathers a disc of neighbours, but only those blurred enough to
   reach it, so soft far dunes spill over the sky and never over the sharp ones in front. */
const dofVertex = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;
const dofFragment = (taps: number) => /* glsl */ `
#include <packing>
uniform sampler2D tColor;
uniform sampler2D tDepth;
uniform vec2 uTexel;
uniform float uNear;
uniform float uFar;
uniform float uFocusFrom;
uniform float uFocusTo;
uniform float uMaxR;
varying vec2 vUv;
float coc(vec2 uv) {
  float z = -perspectiveDepthToViewZ(texture2D(tDepth, uv).x, uNear, uFar);
  return smoothstep(uFocusFrom, uFocusTo, z) * uMaxR;
}
void main() {
  vec4 base = texture2D(tColor, vUv);
  float radius = coc(vUv);
  if (radius < 0.6) { gl_FragColor = base; return; }
  vec3 sum = base.rgb;
  float total = 1.0;
  for (int i = 0; i < ${taps}; i++) {
    float fi = float(i) + 0.5;
    float d = sqrt(fi / ${taps}.0) * radius;
    float a = fi * 2.39996; // golden angle: an even disc of samples
    vec2 uv = vUv + vec2(cos(a), sin(a)) * d * uTexel;
    float w = clamp(coc(uv) - d + 1.0, 0.0, 1.0);
    sum += texture2D(tColor, uv).rgb * w;
    total += w;
  }
  gl_FragColor = vec4(sum / total, 1.0);
}
`;

/** The field: a trapezoid of rows from just below the frame to the horizon, each as wide as
 *  the frame at its distance, rows closer together near the camera. */
function buildField(phone: boolean, aspect: number) {
  const rows = phone ? 190 : 280;
  const cols = phone ? 120 : 220;
  const tanH = Math.tan(((FOV / 2) * Math.PI) / 180) * aspect;
  const halfWidth = (s: number) => (s * tanH + 0.8) * 1.12;
  const position = new Float32Array(rows * cols * 3);
  let i = 0;
  for (let r = 0; r < rows; r++) {
    const s = NEAR * Math.pow(DEPTH / NEAR, r / (rows - 1));
    const half = halfWidth(s);
    for (let c = 0; c < cols; c++) {
      position[i++] = -half + (2 * half * c) / (cols - 1);
      position[i++] = 0;
      position[i++] = s;
    }
  }
  const index = new Uint32Array((rows - 1) * (cols - 1) * 6);
  let k = 0;
  for (let r = 0; r < rows - 1; r++) {
    for (let c = 0; c < cols - 1; c++) {
      const a = r * cols + c;
      const b = a + cols;
      // Counter-clockwise seen from above, so the top of the field faces the camera.
      index[k++] = a;
      index[k++] = a + 1;
      index[k++] = b;
      index[k++] = a + 1;
      index[k++] = b + 1;
      index[k++] = b;
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(position, 3));
  geometry.setIndex(new BufferAttribute(index, 1));
  return geometry;
}

const easeOut = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
const INTERACTIVE = 'a, button, input, select, textarea, label, summary, [role="button"], [contenteditable]';

export default function VoxelDunes(props: VoxelDunesProps) {
  const o = { ...DEFAULTS, ...props };
  const opts = useRef(o);
  opts.current = o;
  const wrap = useRef<HTMLDivElement>(null);
  const holder = useRef<HTMLDivElement>(null);
  const brightTarget = useRef(o.dim);
  const redrawStill = useRef<() => void>(() => {});

  useEffect(() => {
    brightTarget.current = o.dim;
    redrawStill.current();
  }, [o.dim]);

  useEffect(() => {
    const host = holder.current;
    const box = wrap.current;
    if (!host || !box) return;
    const cfg = opts.current;
    addStyles();

    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({ antialias: false, alpha: false, powerPreference: 'low-power' });
    } catch {
      return; // no WebGL: the CSS sky still shows
    }
    const phone = window.matchMedia('(max-width: 640px)').matches;
    const still = !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    // Quality steps: if frames come too slowly while it moves, it drops a step (fewer pixels,
    // then no depth-of-field pass). It never steps back up, so it can't see-saw.
    const tiers = phone
      ? [
          { ratio: 1.25, dof: true },
          { ratio: 1, dof: true },
          { ratio: 1, dof: false },
          { ratio: 0.75, dof: false },
        ]
      : [
          { ratio: 1.75, dof: true },
          { ratio: 1.25, dof: true },
          { ratio: 1, dof: true },
          { ratio: 1, dof: false },
        ];
    let tier = 0;
    const applyRatio = () => renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, tiers[tier].ratio));
    applyRatio();
    host.appendChild(renderer.domElement);
    renderer.domElement.style.cssText = 'display:block;width:100%;height:100%';
    // Sized to its own box, so it works full screen or inside a section.
    const size = { w: box.clientWidth || window.innerWidth, h: box.clientHeight || window.innerHeight };

    const scene = new Scene();
    const camera = new PerspectiveCamera(FOV, size.w / size.h, 0.1, 100);
    const color = hex(cfg.color);
    const accent = hex(cfg.accentColor);
    const bg = hex(cfg.backgroundColor);
    renderer.setClearColor(cfg.backgroundColor);

    const rip = Array.from({ length: RIPPLES }, () => new Vector4(0, 0, 0, 0));
    const fieldUniforms = {
      uTime: { value: 0 },
      uWaveH: { value: cfg.waveHeight },
      uWaveLen: { value: cfg.waveLength },
      uTurb: { value: cfg.turbulence },
      uRipStrength: { value: cfg.ripples },
      uRip: { value: rip },
      uTravel: { value: 0 },
      uCurve: { value: cfg.curvature },
      uColor: { value: color },
      uAccent: { value: accent },
      uBg: { value: bg },
      uAmp: { value: 0.55 * cfg.waveHeight * (0.85 + 0.52 * cfg.turbulence) },
      uSpacing: { value: 0.03 },
      uStretch: { value: 1 },
      uVoxel: { value: cfg.voxelSize },
      uRound: { value: cfg.roundness },
      uBright: { value: brightTarget.current },
      uVoxBright: { value: cfg.brightness },
      uGlow: { value: cfg.glow },
      uHaze: { value: cfg.haze },
      uBloom: { value: cfg.bloom },
      uFocusDepth: { value: 8 },
      uAperture: { value: cfg.aperture },
      uDepth: { value: DEPTH },
      uReveal: { value: still || !cfg.intro ? -10 : DEPTH + 3 },
      uRevealEdge: { value: 0 },
    };
    const fieldMaterial = new ShaderMaterial({
      uniforms: fieldUniforms,
      vertexShader: fieldVertex,
      fragmentShader: fieldFragment,
      transparent: true,
      depthTest: true,
      depthWrite: true,
      blending: NormalBlending,
    });

    const skyUniforms = {
      uRes: { value: new Vector2(1, 1) },
      uHorizon: { value: 1 - cfg.horizon },
      uBright: { value: brightTarget.current },
      uGlow: { value: cfg.glow },
      uHaze: { value: cfg.haze },
      uBg: { value: bg },
      uColor: { value: color },
      uAccent: { value: accent },
    };
    const skyMaterial = new ShaderMaterial({ uniforms: skyUniforms, vertexShader: skyVertex, fragmentShader: skyFragment, depthTest: false, depthWrite: false });
    const sky = new Mesh(new PlaneGeometry(2, 2), skyMaterial);
    sky.frustumCulled = false;
    sky.renderOrder = -1;
    scene.add(sky);

    let builtAspect = size.w / size.h;
    const field = new Mesh(buildField(phone, builtAspect), fieldMaterial);
    field.frustumCulled = false;
    scene.add(field);

    // Camera: pitched so the far edge of the field sits at `horizon` down the screen.
    const tanV = Math.tan(((FOV / 2) * Math.PI) / 180);
    let pitch = 0;
    const aim = () => {
      const edge = DEPTH * 0.9;
      const drop = cfg.curvature * edge * edge * 0.0016;
      const below = Math.atan((CAM_H + drop) / edge);
      pitch = below - Math.atan((2 * cfg.horizon - 1) * tanV);
    };
    aim();
    // px, py: mouse parallax (-1..1). The camera slides a little with the pointer, so the near
    // dunes shift more than the far ones and the field reads in depth.
    const placeCamera = (t: number, px = 0, py = 0) => {
      camera.position.set(Math.sin(t * 0.05) * 0.1 + px * 0.42, CAM_H - py * 0.14, 0);
      camera.rotation.set(-pitch + Math.sin(t * 0.07) * 0.002, Math.sin(t * 0.04) * 0.004, Math.sin(t * 0.09) * 0.003);
      camera.updateMatrixWorld();
    };

    // Grid spacing in world units, from a target pitch in CSS pixels at the bottom of the
    // screen, so the voxels look the same size on any screen.
    const setSpacing = () => {
      const sBottom = CAM_H / Math.tan(pitch + Math.atan(tanV));
      const bottomWidth = 2 * sBottom * tanV * camera.aspect;
      const px = (phone ? 6 : 7.5) / Math.max(0.25, cfg.density);
      fieldUniforms.uSpacing.value = (bottomWidth * px) / size.w;
      // How much the ground is foreshortened a third of the way up the field.
      const grazing = pitch + Math.atan(tanV) * 0.45;
      fieldUniforms.uStretch.value = Math.min(4, Math.max(1, 0.8 / Math.sin(grazing)));
      fieldUniforms.uFocusDepth.value = sBottom + cfg.focus * (DEPTH - sBottom);
    };

    const target = new WebGLRenderTarget(1, 1);
    target.depthTexture = new DepthTexture(1, 1);
    const dofUniforms = {
      tColor: { value: target.texture },
      tDepth: { value: target.depthTexture },
      uTexel: { value: new Vector2(1, 1) },
      uNear: { value: camera.near },
      uFar: { value: camera.far },
      uFocusFrom: { value: 8 },
      uFocusTo: { value: DEPTH },
      uMaxR: { value: 0 },
    };
    const dofMaterial = new ShaderMaterial({
      uniforms: dofUniforms,
      vertexShader: dofVertex,
      fragmentShader: dofFragment(phone ? 12 : 24),
      depthTest: false,
      depthWrite: false,
    });
    const dofQuad = new Mesh(new PlaneGeometry(2, 2), dofMaterial);
    dofQuad.frustumCulled = false;
    const post = new Scene();
    post.add(dofQuad);
    const buffer = new Vector2();
    const draw = () => {
      if (!tiers[tier].dof) {
        renderer.setRenderTarget(null);
        renderer.render(scene, camera);
        return;
      }
      renderer.setRenderTarget(target);
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
      renderer.render(post, camera);
    };

    let sizedTo = '';
    const resize = (force = false) => {
      const w = box.clientWidth || window.innerWidth;
      const h = box.clientHeight || window.innerHeight;
      // Nothing changed (a resize notice can come without one): reallocating the buffers stalls a frame.
      const key = `${w}x${h}`;
      if (key === sizedTo && !force) return;
      sizedTo = key;
      size.w = w;
      size.h = h;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.getDrawingBufferSize(skyUniforms.uRes.value);
      renderer.getDrawingBufferSize(buffer);
      target.setSize(buffer.x, buffer.y);
      dofUniforms.uTexel.value.set(1 / buffer.x, 1 / buffer.y);
      dofUniforms.uMaxR.value = cfg.aperture * 0.045 * buffer.y;
      setSpacing();
      dofUniforms.uFocusFrom.value = fieldUniforms.uFocusDepth.value * 0.75;
      dofUniforms.uFocusTo.value = DEPTH * 0.8;
      // The rows are sized to the frame: rebuild when its shape changes a lot.
      const aspect = w / h;
      if (Math.abs(aspect - builtAspect) / builtAspect > 0.15) {
        field.geometry.dispose();
        field.geometry = buildField(phone, aspect);
        builtAspect = aspect;
      }
    };

    resize();
    let shown = false;
    const show = () => {
      if (!shown) {
        box.classList.add('is-on');
        shown = true;
      }
    };
    const dispose = () => {
      target.depthTexture?.dispose();
      target.dispose();
      dofQuad.geometry.dispose();
      dofMaterial.dispose();
      field.geometry.dispose();
      sky.geometry.dispose();
      fieldMaterial.dispose();
      skyMaterial.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    };
    const syncBright = (v: number) => {
      fieldUniforms.uBright.value = v;
      skyUniforms.uBright.value = v;
    };

    if (still) {
      const once = () => {
        syncBright(brightTarget.current);
        fieldUniforms.uTime.value = 12;
        placeCamera(0);
        draw();
      };
      redrawStill.current = once;
      const onResize = () => {
        resize();
        once();
      };
      once();
      show();
      const watch = new ResizeObserver(onResize);
      watch.observe(box);
      return () => {
        redrawStill.current = () => {};
        watch.disconnect();
        dispose();
      };
    }

    // Ripples: where the pointer meets the field, in field coordinates (so they travel with it).
    const born: number[] = Array(RIPPLES).fill(-1e9);
    let next = 0;
    const ray = new Vector3();
    const drop = (clientX: number, clientY: number, strength: number) => {
      const rect = box.getBoundingClientRect();
      ray.set(((clientX - rect.left) / rect.width) * 2 - 1, 1 - ((clientY - rect.top) / rect.height) * 2, 0.5).unproject(camera);
      ray.sub(camera.position).normalize();
      if (ray.y > -0.01) return;
      const t = camera.position.y / -ray.y;
      const s = -(camera.position.z + ray.z * t);
      if (s > DEPTH * 0.9) return;
      const r = rip[next];
      r.set(camera.position.x + ray.x * t, s + fieldUniforms.uTravel.value, 0, strength);
      born[next] = performance.now();
      next = (next + 1) % RIPPLES;
    };
    let lastWake = 0;
    let wakeX = -1e4;
    let wakeY = -1e4;
    let aimX = 0;
    let aimY = 0;
    let parX = 0;
    let parY = 0;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const rect = box.getBoundingClientRect();
      aimX = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width) * 2 - 1));
      aimY = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height) * 2 - 1));
      const now = performance.now();
      if (now - lastWake < 90 || Math.hypot(e.clientX - wakeX, e.clientY - wakeY) < 14) return;
      lastWake = now;
      wakeX = e.clientX;
      wakeY = e.clientY;
      drop(e.clientX, e.clientY, 0.3);
    };
    // The mouse left the window: drift back to the centre.
    const onLeave = (e: PointerEvent) => {
      if (!e.relatedTarget) aimX = aimY = 0;
    };
    const onClick = (e: MouseEvent) => {
      if (e.target instanceof Element && e.target.closest(INTERACTIVE)) return;
      drop(e.clientX, e.clientY, 1);
    };

    let frame = 0;
    let last = performance.now();
    let lastDrawn = 0;
    let lastY = window.scrollY;
    let travel = window.scrollY * 0.004;
    let velocity = 0;
    let energy = 0;
    let time = 0;
    let introStart = -1;
    let sampled = 0;
    let slow = 0;
    let refresh = 16.7;

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      refresh += (dt * 1000 - refresh) * 0.1;

      // Scrolling flies the camera forward over the field (and back when scrolling up).
      const y = window.scrollY;
      const dy = y - lastY;
      lastY = y;
      velocity += (dy - velocity) * 0.15;
      const goal = y * 0.004;
      travel += (goal - travel) * 0.08;
      fieldUniforms.uTravel.value = travel;
      energy += (Math.min(Math.abs(velocity) / 50, 1) - energy) * 0.05;
      fieldUniforms.uWaveH.value = cfg.waveHeight * (1 + energy * 0.25);
      time += dt * cfg.speed * 2 * (1 + energy * 0.6);

      const bright = fieldUniforms.uBright.value + (brightTarget.current - fieldUniforms.uBright.value) * 0.04;
      syncBright(bright);

      let rippling = false;
      for (let i = 0; i < RIPPLES; i++) {
        const age = (now - born[i]) / 1000;
        if (age < 6) {
          rip[i].z = age;
          rippling = true;
        } else rip[i].w = 0;
      }

      let introDone = true;
      if (cfg.intro) {
        if (introStart < 0) introStart = now;
        const k = (now - introStart) / 2800;
        fieldUniforms.uReveal.value = DEPTH + 3 - easeOut(k) * (DEPTH + 9);
        fieldUniforms.uRevealEdge.value = k < 1 ? 1 - easeOut(k) : 0;
        introDone = k >= 1;
      }

      parX += (aimX - parX) * 0.035;
      parY += (aimY - parY) * 0.035;
      const settling = Math.abs(aimX - parX) + Math.abs(aimY - parY) > 0.003;

      const moving = settling || Math.abs(goal - travel) > 0.0005 || rippling || !introDone || Math.abs(brightTarget.current - bright) > 0.002;
      // Up to 60 fps while anything moves (120 Hz screens would double the work for nothing
      // you can see); about 30 fps for the slow roll at rest.
      // `refresh` is the screen's own frame interval, so 60 and 90 Hz screens draw every frame
      // and a 120 Hz one every other frame.
      const since = now - lastDrawn;
      if (since + refresh * 0.5 < (moving ? 16.6 : 33.3)) return;
      // Too slow while moving (under ~40 fps for most of 45 frames): drop a quality step. Not
      // during the intro, when the page is still loading around it.
      if (moving && introDone && since < 100 && tier < tiers.length - 1) {
        sampled++;
        if (since > 25) slow++;
        if (sampled >= 45) {
          if (slow > 27) {
            tier++;
            applyRatio();
            resize(true);
          }
          sampled = slow = 0;
        }
      }
      lastDrawn = now;
      fieldUniforms.uTime.value = time;
      placeCamera(time, parX, parY);
      draw();
      show();
    };

    const start = () => {
      if (frame) return;
      last = performance.now();
      lastY = window.scrollY;
      frame = requestAnimationFrame(tick);
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };
    let onScreen = true;
    const update = () => {
      if (document.hidden || !onScreen) stop();
      else start();
    };
    const seen = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      update();
    });
    seen.observe(box);
    const watch = new ResizeObserver(() => resize());
    watch.observe(box);

    start();
    document.addEventListener('visibilitychange', update);
    if (cfg.interactive) {
      window.addEventListener('pointermove', onMove, { passive: true });
      document.addEventListener('pointerout', onLeave);
      window.addEventListener('click', onClick);
    }
    return () => {
      stop();
      seen.disconnect();
      watch.disconnect();
      document.removeEventListener('visibilitychange', update);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerout', onLeave);
      window.removeEventListener('click', onClick);
      dispose();
    };
  }, []);

  return (
    <div
      ref={wrap}
      className={'vd-root' + (o.fixed ? ' vd-fixed' : '') + (o.className ? ' ' + o.className : '')}
      aria-hidden
      // Fixed: as tall as the screen with the browser bars hidden (100lvh, in .vd-fixed), so
      // the bars sliding in and out while scrolling on a phone never resize the canvas.
      style={{ ...(o.fixed ? null : { position: 'absolute', inset: 0 }), zIndex: o.zIndex, overflow: 'hidden', pointerEvents: 'none', ...o.style }}
    >
      {/* The sky before the canvas fades in, and without WebGL. */}
      <div
        style={{
          ...fill,
          background: `linear-gradient(180deg, ${o.backgroundColor} 0%, ${o.backgroundColor} 35%, ${o.color}40 ${o.horizon * 100}%, ${o.backgroundColor} ${o.horizon * 100 + 20}%)`,
        }}
      />
      <div ref={holder} className="vd-layer" style={fill} />
      {o.vignette && (
        <div style={{ ...fill, background: `radial-gradient(ellipse 80% 75% at 50% 48%, transparent 55%, ${o.backgroundColor}b3 100%)` }} />
      )}
      {/* Just big enough for its ±4% jitter: a layer four times the screen cost phones memory. */}
      {o.grain > 0 && <div className="vd-grain" style={{ position: 'absolute', inset: '-6%', opacity: o.grain * 0.28 }} />}
    </div>
  );
}
