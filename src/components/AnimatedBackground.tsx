import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import {
  BufferAttribute,
  BufferGeometry,
  Mesh,
  NormalBlending,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three';
import { prefersReducedMotion } from '../lib/curtain';

/*
 * Cinematic voxel dunes behind every page (Three.js, rendered once in Layout).
 * A long-lens camera looks low across a field of small square dots. Dunes roll through the
 * field towards the viewer; light from above and behind brightens their tops and leaves the
 * faces towards you in shadow. Near dots are sharp, far ones blur into a violet haze that
 * meets the sky glow on the horizon. Scrolling pushes the dunes towards you, lifts and tilts
 * the camera, and fast scrolls swell the waves. On load the field lights up front to back.
 * Full strength on the home page, softer elsewhere so forms stay calm.
 * The dots stay fixed and the waves move through them, so they are drawn far to near once
 * (painter's order) with no sorting. Phones get fewer dots; the loop stops while the tab is
 * hidden; reduced motion: one still frame. Without WebGL the CSS sky (.field-sky) shows.
 */

const DEPTH = 30; // how far the field runs (world units)
const NEAR = 2.3; // first row, just below the bottom of the frame
const FOV = 30; // a long lens: flatter perspective, cinematic compression
const CURVE = 0.0012; // how fast the ground falls away towards the horizon

const hex = (h: string) => {
  const n = parseInt(h.slice(1), 16);
  return new Vector3(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
};

const fieldVertex = /* glsl */ `
uniform float uTime;
uniform float uFlow;
uniform float uHeight;
uniform float uEnergy;
uniform float uReveal;
uniform float uScale;
uniform float uFocus;
uniform float uAperture;
uniform float uDepth;
uniform float uCurve;
attribute float aCell;
varying float vLight;
varying float vHaze;
varying float vAlpha;
varying float vBlur;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
// Dunes: long crests running across the view, bent and broken up by slower waves.
float dunes(vec2 p, float t) {
  float h = 0.62 * sin(p.y * 1.05 + 0.9 * sin(p.x * 0.28 + 1.3) + t * 0.55)
          + 0.33 * sin(p.y * 0.47 - p.x * 0.21 - t * 0.32 + 2.1)
          + 0.22 * sin(p.x * 0.55 + p.y * 0.3 + t * 0.4);
  return h + (noise(p * vec2(0.35, 0.5) + vec2(t * 0.05, 0.0)) - 0.5) * 0.7;
}

void main() {
  float s = position.z; // distance into the scene
  vec2 q = vec2(position.x, s + uFlow); // the dunes travel towards the camera with the flow
  float t = uTime;
  float reveal = smoothstep(uReveal, uReveal - 5.0, s);
  float amp = uHeight * (1.0 + uEnergy * 0.5) * reveal;
  float h = dunes(q, t) * amp;
  // Slope from two nearby samples, for the lighting.
  float e = 0.08;
  float hx = (dunes(q + vec2(e, 0.0), t) * amp - h) / e;
  float hs = (dunes(q + vec2(0.0, e), t) * amp - h) / e;
  vec3 n = normalize(vec3(-hx, 1.0, hs));
  vLight = clamp(dot(n, normalize(vec3(0.15, 1.0, -0.6))), 0.0, 1.0);

  vec3 p = vec3(position.x, h - s * s * uCurve - position.x * position.x * 0.004, -s);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  float depth = -mv.z;
  // Depth of field: sharp at the focus, blurring mostly with distance.
  float blur = clamp(max(depth - uFocus, 0.0) * uAperture + max(uFocus - depth, 0.0) * uAperture * 0.4, 0.0, 1.2);
  gl_PointSize = aCell * 0.7 * (1.0 + blur * 1.6) * uScale / depth;
  gl_Position = projectionMatrix * mv;

  // Haze thickens with distance but never fully hides the shape of the far dunes.
  vHaze = smoothstep(uFocus * 2.2, uDepth, depth) * 0.72;
  // The nearest rows sink into shadow, like the dark foreground of a low shot, and stay quiet
  // behind the copy at the bottom of the screen.
  float front = mix(0.45, 1.0, smoothstep(2.3, 6.5, s));
  vAlpha = reveal * front * smoothstep(uDepth, uDepth * 0.82, s) / (1.0 + blur * 1.8);
  vBlur = clamp(blur, 0.0, 1.0);
}
`;

const fieldFragment = /* glsl */ `
uniform vec3 uDark;
uniform vec3 uBase;
uniform vec3 uLit;
uniform vec3 uHaze;
uniform float uBright;
varying float vLight;
varying float vHaze;
varying float vAlpha;
varying float vBlur;

void main() {
  // A square dot with slightly rounded corners; out of focus it softens into a disc.
  vec2 c = gl_PointCoord - 0.5;
  float r = mix(0.09, 0.42, vBlur);
  float soft = 0.02 + 0.06 * vBlur;
  vec2 q = abs(c) - vec2(0.42 - r);
  float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  float a = (1.0 - smoothstep(-soft, soft, d)) * vAlpha;
  if (a < 0.004) discard;

  float l = pow(vLight, 1.6);
  vec3 col = mix(uDark, uBase, smoothstep(0.0, 0.7, l));
  col = mix(col, uLit, smoothstep(0.62, 1.0, l));
  col = mix(col, uHaze, vHaze);
  gl_FragColor = vec4(col * uBright * a, a);
}
`;

const skyVertex = /* glsl */ `
void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

const skyFragment = /* glsl */ `
uniform vec2 uRes;
uniform float uHorizon;
uniform float uBright;
uniform vec3 uTop;
uniform vec3 uGlow;
uniform vec3 uHaze;
void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  float above = uv.y - uHorizon;
  // Dark sky, a violet glow just above the horizon, haze on the line itself.
  vec3 glow = mix(uTop, uGlow, exp(-max(above, 0.0) * 6.5));
  glow = mix(glow, uHaze, exp(-max(above, 0.0) * 30.0));
  vec3 below = mix(uHaze, uTop, smoothstep(0.0, 0.6, -above));
  vec3 col = above > 0.0 ? glow : below;
  // The glow is strongest in the middle of the frame.
  float x = uv.x - 0.5;
  col = mix(uTop, col, 1.0 - 0.45 * x * x * 4.0);
  gl_FragColor = vec4(mix(uTop, col, uBright), 1.0);
}
`;

/** Rows of dots from just below the frame to the horizon. Each row is wide enough to fill the
 *  frame at its distance and has the same number of dots, so cells grow with distance. Rows are
 *  spaced wider than columns: seen this low, the ground is foreshortened, and this way each dot
 *  lands on screen as its own square instead of merging into vertical streaks. */
function buildField(phone: boolean, aspect: number) {
  const across = phone ? 150 : 220;
  const tanH = Math.tan(((FOV / 2) * Math.PI) / 180) * aspect;
  const halfWidth = (s: number) => (s * tanH + 1) * 1.15;
  const rows: number[] = [];
  for (let s = NEAR; s < DEPTH; s += ((2 * halfWidth(s)) / across) * 2.8) rows.push(s);
  rows.reverse(); // far to near, so nearer dunes paint over the ones behind them

  const count = rows.length * across;
  const position = new Float32Array(count * 3);
  const cell = new Float32Array(count);
  let i = 0;
  for (const s of rows) {
    const half = halfWidth(s);
    const step = (2 * half) / across;
    for (let c = 0; c < across; c++) {
      position[i * 3] = -half + (c + 0.5) * step;
      position[i * 3 + 1] = 0;
      position[i * 3 + 2] = s;
      cell[i] = step;
      i++;
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(position, 3));
  geometry.setAttribute('aCell', new BufferAttribute(cell, 1));
  return geometry;
}

const easeOut = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);

export default function AnimatedBackground() {
  const wrap = useRef<HTMLDivElement>(null);
  const holder = useRef<HTMLDivElement>(null);
  const { pathname } = useLocation();
  // Full strength on the home page, softer behind forms and dashboards.
  const brightTarget = useRef(pathname === '/' ? 1 : 0.6);
  const redrawStill = useRef<() => void>(() => {});

  useEffect(() => {
    brightTarget.current = pathname === '/' ? 1 : 0.6;
    redrawStill.current();
  }, [pathname]);

  useEffect(() => {
    const host = holder.current;
    const box = wrap.current;
    if (!host || !box) return;

    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({ antialias: false, alpha: false, powerPreference: 'low-power' });
    } catch {
      return; // no WebGL: the CSS sky still shows
    }
    const phone = window.matchMedia('(max-width: 640px)').matches;
    const still = prefersReducedMotion();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    host.appendChild(renderer.domElement);
    renderer.domElement.className = 'field-canvas';

    const scene = new Scene();
    const camera = new PerspectiveCamera(FOV, window.innerWidth / window.innerHeight, 0.1, 100);

    const haze = hex('#2a1c78');
    const fieldUniforms = {
      uTime: { value: 0 },
      uFlow: { value: 0 },
      uHeight: { value: 0.68 },
      uEnergy: { value: 0 },
      uReveal: { value: still ? DEPTH + 6 : NEAR },
      uScale: { value: 1 },
      uFocus: { value: 4.5 },
      uAperture: { value: 0.075 },
      uDepth: { value: DEPTH },
      uCurve: { value: CURVE },
      uDark: { value: hex('#140b40') },
      uBase: { value: hex('#4b2ee0') },
      uLit: { value: hex('#9d86ff') },
      uHaze: { value: haze },
      uBright: { value: brightTarget.current },
    };
    const fieldMaterial = new ShaderMaterial({
      uniforms: fieldUniforms,
      vertexShader: fieldVertex,
      fragmentShader: fieldFragment,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      blending: NormalBlending,
      premultipliedAlpha: true,
    });

    const skyUniforms = {
      uRes: { value: new Vector2(1, 1) },
      uHorizon: { value: 0.45 },
      uBright: { value: brightTarget.current },
      uTop: { value: hex('#07060e') },
      uGlow: { value: hex('#2a1a6e') },
      uHaze: { value: haze },
    };
    const skyMaterial = new ShaderMaterial({ uniforms: skyUniforms, vertexShader: skyVertex, fragmentShader: skyFragment, depthTest: false, depthWrite: false });
    const sky = new Mesh(new PlaneGeometry(2, 2), skyMaterial);
    sky.frustumCulled = false;
    sky.renderOrder = -1;
    scene.add(sky);

    let builtAspect = window.innerWidth / window.innerHeight;
    const points = new Points(buildField(phone, builtAspect), fieldMaterial);
    points.frustumCulled = false;
    scene.add(points);

    const setScale = () => {
      fieldUniforms.uScale.value = (window.innerHeight * renderer.getPixelRatio()) / (2 * Math.tan(((camera.fov / 2) * Math.PI) / 180));
    };
    const resize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      setScale();
      renderer.getDrawingBufferSize(skyUniforms.uRes.value);
      // The rows are sized to the frame: rebuild when its shape changes a lot.
      const aspect = w / h;
      if (Math.abs(aspect - builtAspect) / builtAspect > 0.15) {
        points.geometry.dispose();
        points.geometry = buildField(phone, aspect);
        builtAspect = aspect;
      }
    };

    const progress = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      return max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    };

    // Camera: low over the dunes; as the page scrolls it lifts and tilts down a little, with a
    // slow handheld drift. The sky's horizon follows the projected far edge of the field.
    const far = new Vector3();
    const placeCamera = (p: number, t: number) => {
      camera.position.set(Math.sin(t * 0.05) * 0.12, 1.0 + p * 0.8, 0);
      camera.lookAt(Math.sin(t * 0.04) * 0.25, 0.55 - p * 1.4, -20);
      camera.rotateZ(Math.sin(t * 0.09) * 0.006 + Math.sin(p * Math.PI) * 0.015);
      camera.updateMatrixWorld();
      const s = DEPTH * 0.92;
      far.set(0, -s * s * CURVE, -s).project(camera);
      skyUniforms.uHorizon.value = (far.y + 1) / 2;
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
      points.geometry.dispose();
      sky.geometry.dispose();
      fieldMaterial.dispose();
      skyMaterial.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    };

    if (still) {
      const once = () => {
        fieldUniforms.uBright.value = brightTarget.current;
        skyUniforms.uBright.value = brightTarget.current;
        fieldUniforms.uTime.value = 12;
        placeCamera(progress(), 12);
        renderer.render(scene, camera);
      };
      redrawStill.current = once;
      const onResize = () => {
        resize();
        once();
      };
      once();
      show();
      window.addEventListener('resize', onResize);
      return () => {
        redrawStill.current = () => {};
        window.removeEventListener('resize', onResize);
        dispose();
      };
    }

    let frame = 0;
    let last = performance.now();
    let lastDrawn = 0;
    let p = progress();
    let lastY = window.scrollY;
    let velocity = 0;
    let time = 0;
    let introStart = -1;

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      const y = window.scrollY;
      const dy = y - lastY;
      lastY = y;
      velocity += (dy - velocity) * 0.15;
      const target = progress();
      p += (target - p) * 0.06;
      const energy = Math.min(Math.abs(velocity) / 45, 1);
      fieldUniforms.uEnergy.value += (energy - fieldUniforms.uEnergy.value) * 0.05;
      // The dunes drift towards you; scrolling pushes them faster (and back when scrolling up).
      fieldUniforms.uFlow.value += dt * 0.45 + dy * 0.008;
      const bright = fieldUniforms.uBright.value + (brightTarget.current - fieldUniforms.uBright.value) * 0.04;
      fieldUniforms.uBright.value = bright;
      skyUniforms.uBright.value = bright;
      time += dt * (1 + fieldUniforms.uEnergy.value * 0.8);

      if (introStart < 0) introStart = now;
      fieldUniforms.uReveal.value = NEAR + easeOut((now - introStart) / 3200) * (DEPTH + 6 - NEAR);

      const moving = dy !== 0 || Math.abs(target - p) > 0.0005 || fieldUniforms.uReveal.value < DEPTH + 6;
      // Full rate while anything moves; about 30 fps for the slow roll at rest.
      if (!moving && now - lastDrawn < 32) return;
      lastDrawn = now;
      fieldUniforms.uTime.value = time;
      placeCamera(p, time);
      renderer.render(scene, camera);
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
    const onVisibility = () => {
      if (document.hidden) stop();
      else start();
    };

    start();
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      stop();
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
      dispose();
    };
  }, []);

  return (
    <div ref={wrap} className="field-bg no-print" aria-hidden>
      <div className="field-sky" />
      <div ref={holder} className="field-layer" />
      <div className="field-vignette" />
      <div className="field-grain" />
    </div>
  );
}
