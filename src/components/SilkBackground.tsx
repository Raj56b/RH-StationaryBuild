import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../lib/curtain';

/*
 * Cinematic aurora behind the home page, drawn by a WebGL fragment shader.
 * Two curtains of light: each has a bright edge, a long glow on one side (the curtain),
 * rays across it and silk threads along it. Scrolling is the camera: it turns the main
 * curtain from a rising swoosh to falling vertical curtains to a diagonal sweep, and the
 * light pours along the curtain as you scroll (faster scroll, stronger flow). At rest it
 * drifts. Lens: a hot spot with an anamorphic streak and a vignette; film grain is a CSS
 * layer (.silk-grain). Reduced motion: one still frame. No WebGL: nothing is drawn and the
 * page keeps its plain dark background.
 */

const vertex = `
attribute vec2 a;
void main() { gl_Position = vec4(a, 0.0, 1.0); }
`;

const fragment = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 uRes;
uniform float uTime;
uniform float uScroll;
uniform float uEnergy;
uniform float uIntro;
uniform float uGain;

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
float fbm2(vec2 p) { return 0.65 * noise(p) + 0.35 * noise(p * 2.03 + 7.1); }
float fbm3(vec2 p) {
  float s = 0.5 * noise(p);
  p = p * 2.03 + vec2(1.7, 9.2);
  s += 0.3 * noise(p);
  p = p * 2.01 + vec2(4.3, 2.8);
  return s + 0.2 * noise(p);
}

// One curtain. u runs along it, d across it (d > 0 is the long glowing side).
vec3 curtain(vec2 p, vec2 c, float ang, float bend, float reach, float flow, float seed, vec3 base, vec3 tip) {
  vec2 q = p - c;
  float cs = cos(ang);
  float sn = sin(ang);
  float u = cs * q.x + sn * q.y;
  float v = -sn * q.x + cs * q.y;
  float t = uTime;
  float center = bend * u * u + 0.07 * sin(u * 2.2 + t * 0.25 + seed) + (fbm2(vec2(u * 1.1 + seed, t * 0.04 + flow * 0.05)) - 0.5) * 0.24;
  float d = v - center;

  // Long soft glow on one side, a white-hot band hugging the edge, a quick fall-off on the other.
  float glow = d > 0.0 ? exp(-d / reach) : exp(-d * d / (0.0015 + reach * reach * 0.03));
  float core = d > 0.0 ? exp(-d / (reach * 0.2)) : exp(-d * d / 0.0012);
  float edge = exp(-d * d / 0.0006);
  // Soft rays across the curtain and fine threads along it; both pour along u with the flow.
  float rays = fbm3(vec2(u * 9.0 + seed * 3.0, d * 1.0 - flow * 0.6));
  float shade = 0.5 + 1.0 * rays * rays;
  float threads = noise(vec2(u * 1.3 - flow, d * 70.0 + seed));
  threads = threads * threads * threads;
  // A finite curtain, brighter in places, so most of the frame stays dark.
  float along = smoothstep(-1.25, -0.25, u) * (1.0 - smoothstep(0.25, 1.3, u));
  along *= 0.3 + 0.95 * fbm2(vec2(u * 0.9 - flow * 0.35, seed + t * 0.03));

  vec3 col = mix(base, tip, smoothstep(0.0, reach * 1.6, max(d, 0.0)));
  vec3 hot = mix(base, vec3(0.92, 1.0, 0.97), 0.55);
  vec3 light = col * glow * 0.45 * shade + hot * core * 0.9 * shade + col * threads * 0.9 * exp(-abs(d) / (reach * 0.45));
  return (light + vec3(0.85, 0.95, 1.0) * edge * 0.7) * along;
}

void main() {
  vec2 frag = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  // y down, in units of the shorter side, so a tall phone screen sees a slice of the light.
  float m = min(uRes.x, uRes.y);
  vec2 p = frag / m;
  vec2 view = uRes / m;
  float s = uScroll;
  float t = uTime;
  float intro = uIntro;
  float flow = t * 0.12 + s * 7.0;

  // Choreography: rising swoosh -> falling curtains -> diagonal sweep.
  float ang = -0.4 + 1.75 * smoothstep(0.0, 0.35, s) + 0.95 * smoothstep(0.45, 0.95, s) - 0.6 * (1.0 - intro);
  vec2 c = view * vec2(0.6 + 0.12 * sin(s * 5.0 + 0.6), 0.5 + 0.12 * sin(s * 3.7) - 0.15 * (1.0 - intro));
  float reach = 0.2 + 0.16 * smoothstep(0.1, 0.5, s) + uEnergy * 0.1;

  vec3 col = curtain(p, c, ang, 0.22, reach, flow, 0.0, vec3(0.2, 0.9, 0.74), vec3(0.58, 0.38, 0.98));
  // A second, fainter fold just behind the first, nearly parallel so they layer instead of crossing.
  vec2 c2 = c + vec2(-0.06 * view.x, 0.07) * (1.0 + sin(s * 4.0));
  col += 0.45 * curtain(p, c2, ang + 0.22 + 0.12 * sin(s * 4.0 + t * 0.05), 0.12, reach * 0.7, flow * 1.25 + 3.0, 5.0, vec3(0.9, 0.38, 0.66), vec3(0.4, 0.45, 0.98));

  // Hot spot riding the main curtain, with an anamorphic streak through it.
  vec2 h = c + vec2(cos(ang), sin(ang)) * (0.15 * sin(s * 3.0 + t * 0.07));
  vec2 dh = p - h;
  float r2 = dot(dh, dh);
  col += vec3(0.85, 0.97, 0.95) * (exp(-r2 * 30.0) * 0.85 + exp(-sqrt(r2) * 4.5) * 0.18);
  col += vec3(0.6, 0.8, 1.0) * exp(-abs(dh.y) * 260.0) * exp(-abs(dh.x) * 2.2) * 0.45;

  vec2 vq = frag / uRes - 0.5;
  col *= 1.0 - smoothstep(0.35, 0.95, length(vq * vec2(1.0, 1.15)));
  col *= intro * uGain;
  col = 1.0 - exp(-col * 1.5);
  gl_FragColor = vec4(col * 0.84 + vec3(0.0196, 0.0235, 0.051), 1.0);
}
`;

const easeOut = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const sh = gl.createShader(type);
  if (!sh) return null;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    console.warn('Aurora shader:', gl.getShaderInfoLog(sh));
    return null;
  }
  return sh;
}

export function SilkBackground() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const gl = canvas?.getContext('webgl', { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'low-power' });
    if (!canvas || !gl) return;

    const vs = compile(gl, gl.VERTEX_SHADER, vertex);
    const fs = compile(gl, gl.FRAGMENT_SHADER, fragment);
    const prog = gl.createProgram();
    if (!vs || !fs || !prog) return;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);

    // One triangle that covers the screen.
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'a');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(prog, 'uRes');
    const uTime = gl.getUniformLocation(prog, 'uTime');
    const uScroll = gl.getUniformLocation(prog, 'uScroll');
    const uEnergy = gl.getUniformLocation(prog, 'uEnergy');
    const uIntro = gl.getUniformLocation(prog, 'uIntro');
    const uGain = gl.getUniformLocation(prog, 'uGain');

    const still = prefersReducedMotion();
    const phone = window.matchMedia('(max-width: 640px)').matches;

    const resize = () => {
      // Well below device resolution: the light is soft, and it keeps phones cool.
      const scale = Math.min(window.devicePixelRatio || 1, 1.5) * (phone ? 0.55 : 0.6);
      canvas.width = Math.max(1, Math.round(window.innerWidth * scale));
      canvas.height = Math.max(1, Math.round(window.innerHeight * scale));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    const progress = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      return max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    };

    const draw = (scroll: number, time: number, energy: number, intro: number) => {
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, time);
      gl.uniform1f(uScroll, scroll);
      gl.uniform1f(uEnergy, energy);
      gl.uniform1f(uIntro, intro);
      gl.uniform1f(uGain, phone ? 0.72 : 1);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const release = () => {
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    };

    resize();

    if (still) {
      const once = () => {
        resize();
        draw(0.12, 20, 0, 1);
      };
      once();
      canvas.classList.add('is-on');
      window.addEventListener('resize', once);
      return () => {
        window.removeEventListener('resize', once);
        release();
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
      energy += (Math.min(Math.abs(gap) * 14, 0.6) - energy) * 0.06;
      const intro = easeOut((now - start) / introMs);
      const moving = intro < 1 || Math.abs(gap) > 0.0004 || energy > 0.01;
      // Full rate while anything moves; about 30 fps for the slow drift at rest.
      if (!moving && now - last < 32) return;
      last = now;
      draw(p, (now - start) / 1000 + 20, energy, intro);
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
      release();
    };
  }, []);

  return (
    <>
      <canvas ref={ref} aria-hidden className="silk-bg no-print" />
      <div aria-hidden className="silk-grain no-print" />
    </>
  );
}
