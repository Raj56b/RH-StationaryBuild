/** Name card characters: animals, birds, bugs, dinosaurs and monsters. Same 240 × 300 box as art.tsx. */
import type { ReactNode } from 'react';
import { Cheeks, Critter, Eyes, FRIENDS, INK, Muzzle, PointEars, RoundEars, Smile, starPath, type EyeKind } from './art';

/** Draws the children twice, the second time flipped left to right. */
const Mirror = ({ children }: { children: ReactNode }) => (
  <>
    {children}
    <g transform="translate(240 0) scale(-1 1)">{children}</g>
  </>
);

const Dots = ({ at, r, c, o }: { at: number[][]; r: number; c: string; o?: number }) => (
  <g fill={c} opacity={o}>
    {at.map(([x, y, q], i) => (
      <circle key={i} cx={x} cy={y} r={q ?? r} />
    ))}
  </g>
);

const OpenMouth = ({ x = 120, y, w = 18 }: { x?: number; y: number; w?: number }) => (
  <path d={`M${x - w} ${y}q${w} ${w * 1.5} ${w * 2} 0z`} fill="#b7354c" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
);

/* ── Jungle ──────────────────────────────────────────────── */

const Tiger = () => (
  <Critter
    fur="#ffa845"
    line="#c9690f"
    tummy="#fff1dc"
    back={
      <>
        <path d="M168 254c40 10 58-14 48-44" fill="none" strokeWidth="19" strokeLinecap="round" />
        <path d="M168 254c40 10 58-14 48-44" fill="none" stroke="#ffa845" strokeWidth="11" strokeLinecap="round" />
        <RoundEars c="#ffa845" inner="#fff1dc" x={64} y={54} r={25} />
      </>
    }
  >
    <path d="M120 46v24M100 48l6 18M140 48l-6 18M34 108l20 5M32 130l20 0M206 108l-20 5M208 130l-20 0" stroke="#5a2d0c" strokeWidth="8" strokeLinecap="round" />
    <ellipse cx="103" cy="152" rx="21" ry="17" fill="#fff1dc" />
    <ellipse cx="137" cy="152" rx="21" ry="17" fill="#fff1dc" />
    <Eyes y={116} gap={40} />
    <path d="M110 136h20l-10 10z" fill="#e0557f" stroke="#e0557f" strokeWidth="4" strokeLinejoin="round" />
    <Muzzle y={150} />
    <Cheeks y={146} gap={64} />
  </Critter>
);

const Monkey = () => (
  <Critter
    fur="#b0713f"
    line="#7a4a22"
    tummy="#ffe0bd"
    back={
      <>
        <path d="M166 256c50 8 66-34 44-56-16-12-32 6-18 18" fill="none" strokeWidth="11" strokeLinecap="round" />
        <RoundEars c="#b0713f" inner="#ffe0bd" x={92} y={112} r={28} />
      </>
    }
  >
    <path d="M120 78c16-18 62-14 62 30 0 16-8 22-8 34 0 24-24 36-54 36s-54-12-54-36c0-12-8-18-8-34 0-44 46-48 62-30z" fill="#ffe0bd" />
    <path d="M112 40c-2-12 4-20 14-22 0 10-2 16-2 22" fill="#b0713f" stroke="#7a4a22" strokeWidth="4" strokeLinejoin="round" />
    <Eyes y={112} gap={30} r={10} />
    <Dots at={[[114, 132], [126, 132]]} r={3} c="#7a4a22" />
    <OpenMouth y={144} w={17} />
    <Cheeks y={138} gap={44} />
  </Critter>
);

const ElephantEars = ({ c, inner }: { c: string; inner: string }) => (
  <Mirror>
    <ellipse cx="32" cy="112" rx="42" ry="52" fill={c} transform="rotate(-10 32 112)" />
    <ellipse cx="32" cy="114" rx="25" ry="34" fill={inner} stroke="none" transform="rotate(-10 32 114)" />
  </Mirror>
);

const ElephantFace = () => (
  <>
    <Eyes y={112} gap={46} r={9.5} />
    <path d="M90 152c-8 12-6 22 4 26M150 152c8 12 6 22-4 26" stroke="#fff" strokeWidth="11" strokeLinecap="round" fill="none" />
    <path d="M120 128c-2 30 4 46 18 60 10 10 24 8 28-4" fill="none" stroke="#7188b3" strokeWidth="35" strokeLinecap="round" />
    <path d="M120 128c-2 30 4 46 18 60 10 10 24 8 28-4" fill="none" stroke="#a7bbdc" strokeWidth="27" strokeLinecap="round" />
    <path d="M110 146h19M113 164h20" stroke="#7188b3" strokeWidth="4" strokeLinecap="round" />
    <Cheeks y={140} gap={66} />
  </>
);

const Elephant = () => (
  <Critter fur="#a7bbdc" line="#7188b3" tummy="#dde7f6" back={<ElephantEars c="#a7bbdc" inner="#ffc7d3" />}>
    <ElephantFace />
  </Critter>
);

const Giraffe = () => (
  <Critter
    fur="#ffd66e"
    line="#c98a2c"
    tummy="#fff3cf"
    back={
      <>
        <Mirror>
          <path d="M96 52V20" strokeWidth="11" strokeLinecap="round" />
          <circle cx="96" cy="14" r="12" fill="#a5652a" />
          <path d="M40 92C16 92 4 78 0 60c22-6 42 2 54 18z" fill="#ffd66e" />
        </Mirror>
      </>
    }
  >
    <g fill="#d9953f">
      <ellipse cx="62" cy="76" rx="14" ry="11" transform="rotate(-30 62 76)" />
      <ellipse cx="178" cy="76" rx="14" ry="11" transform="rotate(30 178 76)" />
      <ellipse cx="120" cy="60" rx="13" ry="10" />
      <circle cx="42" cy="120" r="8" />
      <circle cx="198" cy="120" r="8" />
      <circle cx="80" cy="206" r="8" />
      <circle cx="162" cy="240" r="7" />
    </g>
    <path d="M70 152c0-22 22-32 50-32s50 10 50 32-22 36-50 36-50-14-50-36z" fill="#fff3cf" />
    <Eyes y={108} gap={42} r={10} />
    <Dots at={[[106, 144], [134, 144]]} r={4} c="#a5652a" />
    <Smile y={160} w={13} s={4.5} />
    <Cheeks y={136} gap={70} c="#ff9068" />
  </Critter>
);

const Zebra = () => (
  <Critter
    fur="#ffffff"
    line="#3b3747"
    tummy="#f0f0f5"
    limbs="#3b3747"
    back={
      <>
        <PointEars c="#ffffff" inner="#ffc7d3" />
        <path d="M94 50c-4-18 4-34 26-38 22 4 30 20 26 38z" fill="#3b3747" />
      </>
    }
  >
    <path d="M120 44v28M100 48l5 18M140 48l-5 18M31 104l26 8M30 126l24 2M36 148l20-4M209 104l-26 8M210 126l-24 2M204 148l-20-4" stroke="#3b3747" strokeWidth="8" strokeLinecap="round" />
    <path d="M78 156c0-18 18-26 42-26s42 8 42 26-18 32-42 32-42-14-42-32z" fill="#6d6880" />
    <Eyes y={112} gap={38} r={10} />
    <Dots at={[[108, 150], [132, 150]]} r={4} c="#3b3747" />
    <Smile y={164} w={12} c="#fff" s={4.5} />
    <Cheeks y={140} gap={60} />
  </Critter>
);

const Hippo = () => (
  <Critter fur="#b7a3e6" line="#8069bd" tummy="#e9e1fb" back={<RoundEars c="#b7a3e6" inner="#ffc7d3" x={62} y={48} r={20} />}>
    <path d="M44 146c0-26 34-36 76-36s76 10 76 36-34 44-76 44-76-18-76-44z" fill="#d3c5f4" stroke="#8069bd" strokeWidth="4" />
    <Eyes y={90} gap={40} r={10} />
    <Dots at={[[92, 130], [148, 130]]} r={7} c="#8069bd" />
    <path d="M78 156q42 22 84 0" fill="none" stroke={INK} strokeWidth="4.5" strokeLinecap="round" />
    <path d="M96 164h14v13a7 7 0 01-14 0zM130 164h14v13a7 7 0 01-14 0z" fill="#fff" stroke="#8069bd" strokeWidth="2.5" />
    <Cheeks y={148} gap={62} />
  </Critter>
);

const Rosette = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <circle cx={x} cy={y} r={8 * s} fill="#e09a35" stroke="#6b3f14" strokeWidth={5 * s} strokeDasharray={`${12 * s} ${5 * s}`} />
);

export const Leopard = () => (
  <Critter
    fur="#ffcf63"
    line="#c98a2c"
    tummy="#fff3d6"
    back={
      <>
        <path d="M168 254c40 10 58-14 46-44" fill="none" strokeWidth="19" strokeLinecap="round" />
        <path d="M168 254c40 10 58-14 46-44" fill="none" stroke="#ffcf63" strokeWidth="11" strokeLinecap="round" />
        <RoundEars c="#ffcf63" inner="#6b3f14" x={66} y={54} r={24} />
      </>
    }
  >
    <Rosette x={120} y={62} />
    <Rosette x={84} y={70} />
    <Rosette x={156} y={70} />
    <Rosette x={46} y={108} s={0.85} />
    <Rosette x={194} y={108} s={0.85} />
    <Rosette x={80} y={206} s={0.7} />
    <Rosette x={161} y={208} s={0.7} />
    <ellipse cx="103" cy="152" rx="21" ry="17" fill="#fff3d6" />
    <ellipse cx="137" cy="152" rx="21" ry="17" fill="#fff3d6" />
    <Eyes y={114} gap={38} r={10} />
    <path d="M110 136h20l-10 10z" fill="#6b3f14" stroke="#6b3f14" strokeWidth="4" strokeLinejoin="round" />
    <Muzzle y={150} />
    <Cheeks y={146} gap={62} />
  </Critter>
);

/* ── Farm ────────────────────────────────────────────────── */

const Cow = () => (
  <Critter
    fur="#ffffff"
    line="#6a5866"
    tummy="#f6f0f2"
    limbs="#6a5866"
    back={
      <Mirror>
        <path d="M74 50C58 44 52 28 56 14c18 4 32 14 36 30z" fill="#ffe0a8" />
        <path d="M42 94C18 98 4 86-2 68c22-8 44-2 56 12z" fill="#6a5866" />
      </Mirror>
    }
  >
    <path d="M34 112c-2-38 22-62 58-70 10 26 2 66-26 82-12 6-28 0-32-12z" fill="#6a5866" />
    <path d="M60 152c0-22 28-30 60-30s60 8 60 30-28 38-60 38-60-16-60-38z" fill="#ffc2cf" />
    <circle cx="80" cy="102" r="14" fill="#fff" />
    <Eyes y={102} gap={40} r={10} />
    <Dots at={[[100, 144], [140, 144]]} r={5.5} c="#e0839a" />
    <Smile y={162} w={14} s={4.5} />
    <circle cx="120" cy="204" r="13" fill="#ffc94f" stroke="#c98a2c" strokeWidth="4" />
  </Critter>
);

const Pig = () => (
  <Critter
    fur="#ffb9c8"
    line="#e57f98"
    tummy="#ffe0e7"
    back={
      <>
        <path d="M172 240c22 0 22-22 8-22s-10 24 14 22 22-20 18-28" fill="none" strokeWidth="7" strokeLinecap="round" />
        <Mirror>
          <path d="M38 96C26 64 30 38 42 22c24 4 44 18 54 36z" fill="#ff9db2" />
        </Mirror>
      </>
    }
  >
    <ellipse cx="120" cy="138" rx="33" ry="24" fill="#ff9db2" stroke="#e57f98" strokeWidth="4" />
    <ellipse cx="108" cy="138" rx="5.5" ry="9" fill="#c25a75" />
    <ellipse cx="132" cy="138" rx="5.5" ry="9" fill="#c25a75" />
    <Eyes y={106} gap={44} r={9.5} />
    <Smile y={170} w={13} s={4.5} />
    <Cheeks y={142} gap={66} c="#f2557a" o={0.45} />
  </Critter>
);

const woolAt = (cx: number, cy: number, rx: number, ry: number, n: number, r: number) =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return <circle key={i} cx={cx + Math.cos(a) * rx} cy={cy + Math.sin(a) * ry} r={r} />;
  });

const Sheep = () => (
  <g strokeLinejoin="round">
    <g fill="#5d5468">
      <rect x="84" y="248" width="20" height="38" rx="10" />
      <rect x="136" y="248" width="20" height="38" rx="10" />
    </g>
    <g fill="#fff" stroke="#cfc6dc" strokeWidth="4">
      {woolAt(120, 214, 50, 36, 10, 23)}
    </g>
    <ellipse cx="120" cy="214" rx="56" ry="42" fill="#fff" />
    <g fill="#fff" stroke="#cfc6dc" strokeWidth="4">
      {woolAt(120, 106, 72, 58, 12, 26)}
    </g>
    <ellipse cx="120" cy="106" rx="76" ry="62" fill="#fff" />
    <Mirror>
      <path d="M62 108c-24 4-38 16-46 34 22 6 42 0 52-14z" fill="#5d5468" />
    </Mirror>
    <path d="M62 112c0-32 24-46 58-46s58 14 58 46c0 40-22 66-58 66s-58-26-58-66z" fill="#776d85" />
    <g fill="#fff">{[[92, 68], [120, 60], [148, 68]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="18" />)}</g>
    <circle cx="96" cy="116" r="15" fill="#fff" />
    <circle cx="144" cy="116" r="15" fill="#fff" />
    <Eyes y={117} gap={24} r={9} />
    <path d="M112 142h16l-8 8z" fill="#ffb9c8" stroke="#ffb9c8" strokeWidth="4" strokeLinejoin="round" />
    <Smile y={158} w={9} c="#fff" />
    <Cheeks y={142} gap={40} r={9} />
  </g>
);

const Chick = () => (
  <g strokeLinejoin="round">
    <path d="M94 258v20M146 258v20M78 284l16-8 16 8M130 284l16-8 16 8" stroke="#f08a24" strokeWidth="8" strokeLinecap="round" fill="none" />
    <path d="M106 48c-8-16-4-28 6-36 2 10 6 14 10 18 2-10 8-16 18-18 2 14-2 26-8 36z" fill="#ffc21f" />
    <path d="M24 160C24 92 62 44 120 44s96 48 96 116c0 66-40 104-96 104s-96-38-96-104z" fill="#ffdc57" />
    <path d="M30 150C6 160 2 190 14 212c22-4 36-18 40-36zM210 150c24 10 28 40 16 62-22-4-36-18-40-36z" fill="#ffc21f" />
    <ellipse cx="120" cy="212" rx="50" ry="42" fill="#fff0b0" />
    <Eyes y={120} gap={42} r={12} />
    <path d="M94 138c8-10 44-10 52 0-6 16-18 24-26 24s-20-8-26-24z" fill="#f08a24" />
    <path d="M96 140q24 10 48 0" fill="none" stroke="#b85d0c" strokeWidth="4" strokeLinecap="round" />
    <Cheeks y={150} gap={66} c="#ff8a5c" />
  </g>
);

const Puppy = () => (
  <Critter
    fur="#f6d7a8"
    line="#b98246"
    tummy="#fff3df"
    back={
      <>
        <path d="M168 250c30 4 44-16 40-40" fill="none" strokeWidth="18" strokeLinecap="round" />
        <path d="M168 250c30 4 44-16 40-40" fill="none" stroke="#f6d7a8" strokeWidth="10" strokeLinecap="round" />
      </>
    }
  >
    <Mirror>
      <path d="M52 62C22 60 4 92 8 136c2 26 22 34 34 18 12-18 8-54 18-78z" fill="#a5652a" stroke="#7a4a22" strokeWidth="4" />
    </Mirror>
    <path d="M136 44c40 2 66 26 70 56-6 26-30 36-48 26-22-12-30-50-22-82z" fill="#c98a4c" />
    <ellipse cx="120" cy="150" rx="38" ry="26" fill="#fff3df" />
    <Eyes y={112} gap={40} r={10.5} />
    <ellipse cx="120" cy="136" rx="13" ry="9" fill={INK} />
    <path d="M110 160h20v12a10 10 0 01-20 0z" fill="#ff7f97" />
    <Muzzle y={152} />
    <Cheeks y={146} gap={58} />
    <path d="M78 198q42 20 84 0" stroke="#e8505b" strokeWidth="10" strokeLinecap="round" fill="none" />
    <circle cx="120" cy="214" r="10" fill="#ffc94f" />
  </Critter>
);

const Duck = () => (
  <g strokeLinejoin="round">
    <path d="M92 258v20M140 258v20M76 284l16-8 16 8M124 284l16-8 16 8" stroke="#f08a24" strokeWidth="8" strokeLinecap="round" fill="none" />
    <path d="M44 196c0-34 30-52 74-52 34 0 58 8 76 24 12-10 22-14 34-14-2 30-8 56-24 74-20 24-48 34-80 34-48 0-80-24-80-66z" fill="#fff" stroke="#c9d3e6" strokeWidth="4" />
    <path d="M96 190c30-12 70-6 88 12-14 26-62 34-88 8z" fill="#e6ecf7" />
    <path d="M26 96c0-42 30-68 70-68s70 26 70 68-28 72-70 72-70-30-70-72z" fill="#fff" stroke="#c9d3e6" strokeWidth="4" />
    <path d="M54 156q42 22 84 2" stroke="#4f9bd6" strokeWidth="13" strokeLinecap="round" fill="none" />
    <path d="M52 112c6-12 64-12 72 0 2 14-14 26-36 26s-40-12-36-26z" fill="#ffa02e" />
    <path d="M54 115q34 12 68 0" fill="none" stroke="#b85d0c" strokeWidth="4" strokeLinecap="round" />
    <Eyes x={88} y={86} gap={30} r={10.5} />
    <Cheeks x={88} y={108} gap={50} r={10} />
    <path d="M86 30c-2-12 4-20 12-24 2 8 6 14 4 24z" fill="#fff" stroke="#c9d3e6" strokeWidth="4" />
  </g>
);

/* ── Owls ────────────────────────────────────────────────── */

function Owl({ c, wing, belly, mark, eye = 'open', children }: { c: string; wing: string; belly: string; mark: string; eye?: EyeKind; children?: ReactNode }) {
  return (
    <g strokeLinejoin="round">
      <path d="M92 272v12M102 274v12M138 274v12M148 272v12" stroke="#f08a24" strokeWidth="9" strokeLinecap="round" />
      <path d="M42 72C38 44 34 24 30 8c26 4 46 12 62 24 18-5 38-5 56 0 16-12 36-20 62-24-4 16-8 36-12 64 12 24 16 52 16 86 0 74-38 120-94 120S26 232 26 158c0-34 4-62 16-86z" fill={c} />
      <path d="M120 150c36 0 60 24 60 62 0 34-24 60-60 60s-60-26-60-60c0-38 24-62 60-62z" fill={belly} />
      <g fill="none" stroke={mark} strokeWidth="5" strokeLinecap="round">
        {[[96, 190], [120, 190], [144, 190], [108, 212], [132, 212], [96, 234], [120, 234], [144, 234]].map(([x, y], i) => (
          <path key={i} d={`M${x - 8} ${y}q8 9 16 0`} />
        ))}
      </g>
      <path d="M30 146C6 168 2 210 18 240c28-12 40-46 34-82zM210 146c24 22 28 64 12 94-28-12-40-46-34-82z" fill={wing} />
      <path d="M120 86C104 58 60 56 44 84c-12 30 8 62 40 62 16 0 28-6 36-18 8 12 20 18 36 18 32 0 52-32 40-62-16-28-60-26-76 2z" fill={wing} />
      <circle cx="82" cy="104" r="31" fill="#fff" />
      <circle cx="158" cy="104" r="31" fill="#fff" />
      <Eyes y={106} gap={37} r={eye === 'open' ? 17 : 15} kind={eye} />
      <path d="M106 126c4-8 24-8 28 0-2 14-8 22-14 26-6-4-12-12-14-26z" fill="#ffa02e" />
      <Cheeks y={146} gap={66} r={10} />
      {children}
    </g>
  );
}

const OwlPlain = () => <Owl c="#a86bc9" wing="#8a4fae" belly="#ffd98a" mark="#d99a35" eye="wink" />;
const OwlSleepy = () => (
  <Owl c="#3fb5b0" wing="#258f8c" belly="#e3f6c5" mark="#7fb84e" eye="happy">
    <path d="M64 46c20-34 80-42 112-4 14-8 34 0 38 18-14 4-28 2-38-6-32 12-80 12-112-8z" fill="#5f6fd6" />
    <path d="M62 48c30 14 84 16 116 2" stroke="#fff" strokeWidth="11" strokeLinecap="round" fill="none" />
    <circle cx="216" cy="62" r="13" fill="#fff" />
  </Owl>
);
const OwlGrad = () => (
  <Owl c="#6f8df0" wing="#4a68d0" belly="#e4ebff" mark="#9db1f2">
    <path d="M78 40v22c24 14 60 14 84 0V40z" fill="#27346f" />
    <path d="M120 2l88 32-88 32-88-32z" fill="#33448c" />
    <path d="M120 34l66 8v28" stroke="#ffd14f" strokeWidth="5" fill="none" strokeLinecap="round" />
    <circle cx="186" cy="76" r="9" fill="#ffd14f" />
  </Owl>
);
const OwlBow = () => (
  <Owl c="#f58fb0" wing="#e06a93" belly="#ffe3ec" mark="#f0a0bb">
    <path d="M120 44c-18-22-42-24-50-18-4 18 4 42 10 46 14-2 30-12 40-28zM120 44c18-22 42-24 50-18 4 18-4 42-10 46-14-2-30-12-40-28z" fill="#8f6be8" />
    <circle cx="120" cy="46" r="13" fill="#6c49c9" />
  </Owl>
);
const OwlGlasses = () => (
  <Owl c="#f5a04a" wing="#dd7f22" belly="#fff0d4" mark="#eeb56b">
    <g fill="none" stroke={INK} strokeWidth="7">
      <circle cx="82" cy="104" r="35" />
      <circle cx="158" cy="104" r="35" />
      <path d="M117 100q3-4 6 0" />
    </g>
    <path d="M86 262c12-10 24-10 34-2 10-8 22-8 34 2v-44c-12-8-24-8-34 0-10-8-22-8-34 0z" fill="#e8505b" />
    <path d="M120 218v42" stroke="#b12f3c" strokeWidth="4" />
  </Owl>
);
const OwlScarf = () => (
  <Owl c="#a5774f" wing="#83572f" belly="#f7e6cd" mark="#cda67c" eye="wink">
    <path d="M44 158c44 22 108 22 152 0l4 20c-48 24-112 24-160 0z" fill="#46b98a" />
    <path d="M148 178l30-6 12 58-32 6z" fill="#46b98a" />
    <path d="M154 206l32-6" stroke="#fff" strokeWidth="6" />
    <path d="M72 168l4 18M104 174l2 18M138 174l-2 18" stroke="#fff" strokeWidth="6" />
  </Owl>
);

/* ── Garden bugs ─────────────────────────────────────────── */

const Antennae = ({ x = 120, y, c, tip = c }: { x?: number; y: number; c: string; tip?: string }) => (
  <>
    <path d={`M${x - 16} ${y}c-4-22-14-32-28-34M${x + 16} ${y}c4-22 14-32 28-34`} fill="none" stroke={c} strokeWidth="6" strokeLinecap="round" />
    <circle cx={x - 46} cy={y - 34} r="9" fill={tip} />
    <circle cx={x + 46} cy={y - 34} r="9" fill={tip} />
  </>
);

const Ladybird = () => (
  <g>
    <path d="M36 160l-22-12M28 200l-24 4M42 238l-20 18M204 160l22-12M212 200l24 4M198 238l20 18" stroke={INK} strokeWidth="9" strokeLinecap="round" />
    <Antennae y={52} c={INK} />
    <path d="M58 104c0-36 28-58 62-58s62 22 62 58-28 52-62 52-62-16-62-52z" fill="#3d3850" />
    <path d="M24 194c0-56 42-92 96-92s96 36 96 92c0 54-42 90-96 90s-96-36-96-90z" fill="#f0483f" />
    <path d="M60 116c14-12 36-14 60-14s46 2 60 14c-10 20-34 30-60 30s-50-10-60-30z" fill="#3d3850" />
    <path d="M120 146v138" stroke="#3d3850" strokeWidth="6" />
    <Dots at={[[72, 176, 15], [168, 176, 15], [92, 222, 13], [148, 222, 13], [50, 218, 10], [190, 218, 10], [98, 262, 8], [142, 262, 8]]} r={12} c="#3d3850" />
    <circle cx="98" cy="90" r="17" fill="#fff" />
    <circle cx="142" cy="90" r="17" fill="#fff" />
    <Eyes y={92} gap={22} r={10} />
    <Smile y={116} w={12} c="#fff" s={5} />
    <Cheeks y={114} gap={42} r={9} />
  </g>
);

const Bee = () => (
  <g>
    <g fill="#bfe6fb" stroke="#8cc6e8" strokeWidth="4">
      <ellipse cx="116" cy="76" rx="32" ry="52" transform="rotate(-18 116 76)" />
      <ellipse cx="172" cy="84" rx="30" ry="48" transform="rotate(26 172 84)" />
    </g>
    <path d="M218 176l22 10-20 14z" fill={INK} />
    <clipPath id="nc-bee">
      <path d="M8 186c0-48 44-78 108-78s110 30 110 78-46 78-110 78S8 234 8 186z" />
    </clipPath>
    <g clipPath="url(#nc-bee)">
      <rect y="100" width="240" height="170" fill="#ffd042" />
      <path d="M118 100c18 50 18 120 0 170h28c18-50 18-120 0-170zM172 100c18 50 18 120 0 170h26c14-50 14-120 0-170z" fill="#3d3850" />
    </g>
    <Antennae x={64} y={122} c={INK} />
    <Eyes x={62} y={176} gap={26} r={11} />
    <Smile x={62} y={196} w={12} s={5} />
    <Cheeks x={62} y={200} gap={40} r={10} c="#ff7a4d" />
  </g>
);

const Snail = () => (
  <g>
    <path d="M44 108V70M78 108V66" stroke="#f0a880" strokeWidth="11" strokeLinecap="round" />
    <path d="M14 140c0-26 18-42 46-42s46 18 46 46v66c0 14 10 20 24 20h84c18 0 26 14 26 28 0 18-10 26-26 26H70c-34 0-50-22-50-56z" fill="#ffc7a3" />
    <circle cx="156" cy="168" r="80" fill="#9b7ff0" />
    <path d="M156 168c0-12 18-12 20 4 2 22-28 34-46 16-22-24-4-66 34-66 42 0 62 40 48 76" fill="none" stroke="#d3c5ff" strokeWidth="13" strokeLinecap="round" />
    <circle cx="44" cy="60" r="19" fill="#fff" />
    <circle cx="80" cy="56" r="19" fill="#fff" />
    <Eyes x={62} y={59} gap={17} r={11} />
    <path d="M36 150q20 22 42 0z" fill="#b7354c" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
    <Cheeks x={58} y={146} gap={36} r={9} c="#ff7a7a" />
  </g>
);

const Caterpillar = () => (
  <g>
    <g stroke="#4f9a2c" strokeWidth="9" strokeLinecap="round">
      <path d="M86 262v20M108 266v18M134 258v24M156 258v24M184 238v42M206 236v42" />
    </g>
    <circle cx="198" cy="206" r="40" fill="#8fd05a" />
    <circle cx="152" cy="226" r="42" fill="#b5e37c" />
    <circle cx="102" cy="226" r="44" fill="#8fd05a" />
    <Dots at={[[204, 188, 9], [158, 204, 9]]} r={9} c="#e9f8c8" />
    <Antennae x={80} y={72} c="#4f9a2c" tip="#ffc94f" />
    <circle cx="80" cy="134" r="70" fill="#b5e37c" />
    <Eyes x={78} y={126} gap={28} r={13} />
    <OpenMouth x={78} y={148} w={17} />
    <Cheeks x={78} y={152} gap={46} r={11} />
  </g>
);

const Dragonfly = () => (
  <g>
    <g fill="#bfeaf5" stroke="#6fc4dc" strokeWidth="4">
      <Mirror>
        <ellipse cx="56" cy="134" rx="60" ry="22" transform="rotate(18 56 134)" />
        <ellipse cx="60" cy="184" rx="52" ry="19" transform="rotate(-16 60 184)" />
      </Mirror>
    </g>
    <path d="M120 130v140" stroke="#ee6c8c" strokeWidth="27" strokeLinecap="round" />
    <path d="M108 176h24M108 204h24M108 232h24" stroke="#ffc2d0" strokeWidth="8" />
    <Antennae y={42} c="#b93d60" />
    <circle cx="120" cy="84" r="54" fill="#ee6c8c" />
    <circle cx="96" cy="76" r="21" fill="#fff" />
    <circle cx="144" cy="76" r="21" fill="#fff" />
    <Eyes y={79} gap={22} r={12} />
    <Smile y={106} w={13} s={5} />
    <Cheeks y={106} gap={34} c="#ffd0da" r={9} o={0.8} />
  </g>
);

const Mushroom = () => (
  <g>
    <path d="M78 150h84l14 104c2 20-14 32-56 32s-58-12-56-32z" fill="#ffeacb" />
    <path d="M8 152C8 80 56 26 120 26s112 54 112 126c0 22-50 32-112 32S8 174 8 152z" fill="#ee4b4b" />
    <path d="M30 168c24 10 56 14 90 14s66-4 90-14c-16 18-46 26-90 26s-74-8-90-26z" fill="#d9c09a" />
    <Dots at={[[70, 82, 17], [136, 60, 20], [186, 108, 16], [112, 120, 13], [42, 134, 12], [164, 152, 10]]} r={12} c="#fff" />
    <Eyes y={218} gap={24} r={10} />
    <Smile y={234} w={11} s={4.5} />
    <Cheeks y={238} gap={38} r={9} />
    <path d="M20 286c2-16 10-26 16-32 4 12 6 20 14 30zM190 286c2-16 10-26 18-32 4 12 6 20 16 30z" fill="#7cc25a" />
  </g>
);

/* ── Butterflies ─────────────────────────────────────────── */

const heart = (x: number, y: number, s: number) => `M${x} ${y + 12 * s}C${x - 22 * s} ${y - 2 * s} ${x - 12 * s} ${y - 18 * s} ${x} ${y - 7 * s}C${x + 12 * s} ${y - 18 * s} ${x + 22 * s} ${y - 2 * s} ${x} ${y + 12 * s}z`;

function Butterfly({ a, b, c, body, kind }: { a: string; b: string; c: string; body: string; kind: 'heart' | 'dots' | 'eye' | 'stripes' | 'star' | 'edge' }) {
  return (
    <g strokeLinejoin="round">
      <Antennae y={76} c={body} />
      <Mirror>
        <path d="M114 168C92 178 50 178 36 204c-12 28 6 58 34 58 26 0 42-32 46-66z" fill={b} />
        <path d="M116 150C96 88 52 46 18 62c-24 14-20 62 0 92 18 26 62 30 96 18z" fill={a} />
        {kind === 'edge' && <path d="M22 72c-14 18-10 54 6 76 12 18 34 24 56 24M46 202c-10 22 4 48 26 50" fill="none" stroke={c} strokeWidth="11" strokeLinecap="round" />}
        {kind === 'heart' && <path d={heart(56, 118, 1.7) + heart(74, 218, 1)} fill={c} />}
        {kind === 'dots' && <Dots at={[[42, 92, 12], [66, 122, 14], [34, 130, 9], [84, 150, 8], [64, 208, 10], [78, 234, 8], [90, 206, 7]]} r={9} c={c} />}
        {kind === 'eye' && (
          <>
            <circle cx="54" cy="114" r="25" fill={c} />
            <circle cx="54" cy="114" r="13" fill={body} />
            <circle cx="72" cy="216" r="15" fill={c} />
            <circle cx="72" cy="216" r="7" fill={body} />
          </>
        )}
        {kind === 'stripes' && <path d="M104 148C84 112 62 92 36 82M98 158C74 136 50 124 22 118M96 166c-20-8-40-10-60-12M100 186c-16 4-32 10-46 22M104 198c-10 10-20 24-26 42" fill="none" stroke={c} strokeWidth="8" strokeLinecap="round" />}
        {kind === 'star' && <path d={starPath(54, 114, 26, 0.5) + starPath(74, 216, 15, 0.5)} fill={c} stroke={c} strokeWidth="6" />}
      </Mirror>
      <path d="M106 138h28v88c0 22-28 22-28 0z" fill={body} />
      <circle cx="120" cy="112" r="38" fill={body} />
      <circle cx="106" cy="108" r="13" fill="#fff" />
      <circle cx="134" cy="108" r="13" fill="#fff" />
      <Eyes y={110} gap={13} r={7.5} />
      <Smile y={127} w={8} c="#fff" />
    </g>
  );
}

const ButterflyPink = () => <Butterfly a="#ff9fbe" b="#f2557a" c="#ffe3ec" body="#4b2a5c" kind="heart" />;
const ButterflyBlue = () => <Butterfly a="#7fb0f5" b="#4a7be0" c="#e0ecff" body="#27346f" kind="dots" />;
const ButterflyYellow = () => <Butterfly a="#ffc94f" b="#ff9a3d" c="#fff0b8" body="#7a4420" kind="eye" />;
const ButterflyViolet = () => <Butterfly a="#b99cf8" b="#8f6be8" c="#f0e8ff" body="#43307a" kind="star" />;
const ButterflyTeal = () => <Butterfly a="#62d1c3" b="#27a596" c="#d6fff5" body="#114a45" kind="stripes" />;
const ButterflyOrange = () => <Butterfly a="#ff9a4d" b="#f2703a" c="#5a2d0c" body="#5a2d0c" kind="edge" />;

/* ── Birds ───────────────────────────────────────────────── */

const Flamingo = () => (
  <g fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d="M126 216v66M150 212l-2 30-34 4M126 284h-18" stroke="#c94a78" strokeWidth="8" />
    <path d="M70 172c0-34 34-56 74-52 40 2 78 24 92 50-24 2-28 8-40 20-18 22-40 34-66 34-36 0-60-18-60-52z" fill="#ff86a8" />
    <path d="M116 168c22-18 62-14 88 2-18 26-60 40-84 22-8-6-10-16-4-24z" fill="#f2557a" />
    <path d="M92 170C48 152 44 116 76 98c26-16 24-50-4-52" stroke="#ff86a8" strokeWidth="27" />
    <circle cx="70" cy="50" r="36" fill="#ff86a8" />
    <path d="M42 42C18 44 8 60 10 82c14-2 30-10 38-18z" fill="#fff2d9" />
    <path d="M10 82c-2-12 0-20 4-28 10 4 18 10 22 18-8 6-16 10-26 10z" fill={INK} />
    <Eyes x={70} y={44} gap={0} r={9} />
    <ellipse cx="82" cy="62" rx="10" ry="7" fill="#f2557a" opacity="0.7" />
  </g>
);

const Toucan = () => (
  <g strokeLinejoin="round">
    <path d="M150 232l28 54h-36l-24-50z" fill="#3d3850" />
    <path d="M112 258v18M138 258v18" stroke="#f08a24" strokeWidth="9" strokeLinecap="round" />
    <path d="M70 100c0-44 26-72 66-72 48 0 76 44 76 110 0 72-34 122-82 122-42 0-60-34-60-160z" fill="#3d3850" />
    <path d="M74 108c0-38 22-56 50-56 24 0 38 18 38 46 0 46-20 76-52 88-26-6-36-36-36-78z" fill="#fff" />
    <path d="M150 150c34 4 54 34 48 80-36 0-62-30-48-80z" fill="#5a5378" />
    <path d="M78 84C44 58 4 70-2 118c0 8 6 10 12 6 18-14 44-14 70-8z" fill="#ffb62e" />
    <path d="M-2 118c0-22 10-38 24-46 4 14 2 32-6 48-6 4-18 8-18-2z" fill={INK} />
    <path d="M14 104c20-10 42-10 66-4" stroke="#e8702a" strokeWidth="6" fill="none" />
    <circle cx="112" cy="86" r="18" fill="#5fc9e8" />
    <Eyes x={112} y={86} gap={0} r={11} />
    <ellipse cx="104" cy="122" rx="12" ry="8" fill="#ff8f9c" opacity="0.7" />
  </g>
);

const Parrot = () => (
  <g strokeLinejoin="round">
    <path d="M104 216l-18 72 34-14 16 14 18-76z" fill="#2f7fd6" />
    <path d="M46 116c0-54 32-92 78-92s78 38 78 92c0 74-30 126-78 126s-78-52-78-126z" fill="#f0483f" />
    <path d="M150 120c38 10 58 48 44 102-34-8-60-46-44-102z" fill="#ffc21f" />
    <path d="M168 154c22 14 32 40 26 68-18-4-32-18-38-36z" fill="#2f9e5f" />
    <path d="M180 190c10 8 14 20 14 32-12-2-20-8-26-18z" fill="#2f7fd6" />
    <path d="M62 92c4-32 34-44 56-30 18 14 18 46 0 62-30 12-60-2-56-32z" fill="#fff" />
    <path d="M78 88C46 76 22 96 26 134c6 4 12 4 16 0 12-12 30-16 48-14z" fill="#3d3850" />
    <Eyes x={104} y={88} gap={0} r={12} />
    <ellipse cx="108" cy="116" rx="11" ry="7" fill="#ff8f9c" opacity="0.75" />
    <path d="M108 28c-6-16 0-24 8-28 4 10 10 12 18 10 2 10-4 18-12 22z" fill="#f0483f" />
    <path d="M100 240v18M130 240v18" stroke="#3d3850" strokeWidth="8" strokeLinecap="round" />
    <path d="M40 264h160" stroke="#a5652a" strokeWidth="14" strokeLinecap="round" />
  </g>
);

function RoundBird({ c, wing, belly, beak, long, children }: { c: string; wing: string; belly: string; beak: string; long?: boolean; children?: ReactNode }) {
  return (
    <g strokeLinejoin="round">
      <path d="M104 250v30M138 250v30M90 284h28M124 284h28" stroke={beak} strokeWidth="8" strokeLinecap="round" />
      <path d="M186 180l50-12-8 26 10 18-58 4z" fill={wing} />
      {children}
      <path d="M22 152C22 88 62 46 114 46c58 0 96 46 96 106 0 62-40 102-96 102s-92-40-92-102z" fill={c} />
      <path d="M36 190c0-36 26-56 58-56s56 22 56 56c0 36-22 64-50 64-36-4-60-26-64-64z" fill={belly} />
      <path d="M140 148c40-4 62 18 64 58-38 10-76-10-64-58z" fill={wing} />
      <path d={long ? 'M40 118L-14 132l54 14z' : 'M34 112L4 130l32 14z'} fill={beak} />
      <circle cx="78" cy="112" r="21" fill="#fff" />
      <Eyes x={74} y={113} gap={0} r={13} />
      <ellipse cx="82" cy="146" rx="13" ry="8.5" fill="#ff8f9c" opacity="0.75" />
    </g>
  );
}

const Robin = () => <RoundBird c="#a5774f" wing="#7a5433" belly="#ff8a4d" beak="#ffb62e" />;
const Kingfisher = () => (
  <RoundBird c="#2fa3e0" wing="#1a73b8" belly="#ffb05c" beak="#3d3850" long>
    <path d="M110 52C104 26 120 10 142 8c-4 10-4 14 0 22 10-4 18-4 28 0-8 18-22 30-36 34z" fill="#1a73b8" />
  </RoundBird>
);

const Swan = () => (
  <g strokeLinejoin="round" strokeLinecap="round">
    <path d="M48 214c-6-34 14-50 48-48 32 2 50 10 70-2 22-14 42-34 70-36-2 54-12 130-104 136-44 2-78-10-84-50z" fill="#fff" stroke="#c9d3e6" strokeWidth="4" />
    <path d="M110 208c32 4 72-10 98-40-4 40-32 66-74 66-18 0-28-14-24-26z" fill="#e6ecf7" />
    <path d="M78 212C24 182 92 134 74 84" stroke="#c9d3e6" strokeWidth="35" fill="none" />
    <path d="M80 214C26 184 94 136 74 84" stroke="#fff" strokeWidth="27" fill="none" />
    <circle cx="72" cy="74" r="35" fill="#fff" stroke="#c9d3e6" strokeWidth="4" />
    <path d="M82 112c10-16 14-30 12-42" stroke="#fff" strokeWidth="18" fill="none" />
    <path d="M44 66L8 88c10 10 28 10 42 2z" fill="#ffa02e" />
    <path d="M44 62l-8 10 10 16 8-8z" fill={INK} />
    <Eyes x={72} y={68} gap={0} r={9.5} />
    <ellipse cx="80" cy="88" rx="10" ry="6.5" fill="#ff8f9c" opacity="0.7" />
    <path d="M52 44l4-24 14 12 10-16 10 16 14-10-2 26z" fill="#ffd14f" />
    <path d="M8 268c18-12 36-12 54 0s36 12 54 0 36-12 54 0 36 12 54 0" stroke="#7cc4ee" strokeWidth="9" fill="none" />
  </g>
);

export const Peacock = () => (
  <g strokeLinejoin="round" transform="translate(27 72) scale(0.72)">
    {Array.from({ length: 9 }, (_, i) => (
      <g key={i} transform={`rotate(${(i - 4) * 22} 120 200)`}>
        <ellipse cx="120" cy="92" rx="23" ry="86" fill={i % 2 ? '#2f9e7f' : '#3fb894'} />
        <circle cx="120" cy="38" r="17" fill="#ffd14f" />
        <circle cx="120" cy="38" r="11" fill="#2f7fd6" />
        <circle cx="120" cy="40" r="5" fill="#1b2454" />
      </g>
    ))}
    <path d="M104 262v20M136 262v20M92 286h24M124 286h24" stroke="#f08a24" strokeWidth="8" strokeLinecap="round" />
    <path d="M78 214c0-28 14-40 16-76h52c2 36 16 48 16 76 0 34-18 52-42 52s-42-18-42-52z" fill="#2563c9" />
    <path d="M120 88V58M108 90L96 64M132 90l12-26" stroke="#2563c9" strokeWidth="5" strokeLinecap="round" />
    <Dots at={[[120, 54], [94, 60], [146, 60]]} r={7} c="#ffd14f" />
    <circle cx="120" cy="124" r="41" fill="#2f7fe6" />
    <circle cx="104" cy="118" r="14" fill="#fff" />
    <circle cx="136" cy="118" r="14" fill="#fff" />
    <Eyes y={120} gap={15} r={9} />
    <path d="M110 134h20l-10 16z" fill="#ffa02e" />
    <path d="M96 206q24 18 48 0M100 228q20 14 40 0" stroke="#7db4ff" strokeWidth="6" fill="none" strokeLinecap="round" />
  </g>
);

/* ── Snow ────────────────────────────────────────────────── */

const Penguin = () => (
  <g strokeLinejoin="round">
    <path d="M78 286c-22 0-30-14-8-22h36c8 10 0 22-28 22zM162 286c22 0 30-14 8-22h-36c-8 10 0 22 28 22z" fill="#ffa02e" />
    <path d="M36 138C10 168 4 206 12 228c24-8 40-30 42-58zM204 138c26 30 32 68 24 90-24-8-40-30-42-58z" fill="#2b3256" />
    <path d="M30 146C30 70 64 20 120 20s90 50 90 126c0 84-34 126-90 126S30 230 30 146z" fill="#3a4370" />
    <path d="M120 92c-12-26-64-24-64 22 0 20 8 30 8 50 0 62 20 98 56 98s56-36 56-98c0-20 8-30 8-50 0-46-52-48-64-22z" fill="#fff" />
    <Eyes y={112} gap={34} r={11} />
    <path d="M100 130c8-8 32-8 40 0-6 12-14 18-20 18s-14-6-20-18z" fill="#ffa02e" />
    <Cheeks y={142} gap={48} />
    <path d="M46 182c44 20 104 20 148 0l2 18c-46 22-106 22-152 0z" fill="#e8505b" />
    <path d="M148 196l28-6 8 48-28 6z" fill="#e8505b" />
    <path d="M152 222l28-6" stroke="#fff" strokeWidth="6" />
  </g>
);

const PolarBear = () => (
  <Critter fur="#ffffff" line="#9fb6d6" tummy="#eef4fc" back={<RoundEars c="#ffffff" inner="#ffd3dd" x={66} y={54} r={26} />}>
    <ellipse cx="120" cy="148" rx="31" ry="24" fill="#e6eefa" />
    <Eyes y={118} gap={42} r={10} />
    <ellipse cx="120" cy="138" rx="12" ry="8" fill={INK} />
    <Muzzle y={152} />
    <Cheeks y={146} gap={60} />
    <path d="M30 100C28 46 66 14 120 14s92 32 90 86c-50-20-130-20-180 0z" fill="#4f9bd6" stroke="#2f78b4" strokeWidth="4" />
    <path d="M28 98c54-22 130-22 184 0" stroke="#fff" strokeWidth="22" strokeLinecap="round" fill="none" />
    <circle cx="120" cy="8" r="17" fill="#fff" stroke="#9fb6d6" strokeWidth="4" />
  </Critter>
);

const Seal = () => (
  <g strokeLinejoin="round">
    <path d="M186 248c10-24 26-34 50-34-2 14-6 22-14 30 8 8 12 18 12 30-22 2-38-6-48-26z" fill="#7f8fb0" />
    <path d="M30 120C30 66 64 34 112 34s82 32 82 86c0 24-4 38 4 64 8 24 10 44 4 66-6 22-34 34-88 34-58 0-88-12-92-38-2-18 0-36 4-56 4-24 4-46 4-70z" fill="#a9b7d2" />
    <path d="M60 200c10 34 94 34 104 0 10 30 8 56-2 74-30 8-70 8-100 0-12-18-12-44-2-74z" fill="#dde5f3" />
    <path d="M28 214c-22 10-30 34-22 56 20 2 36-8 44-26zM196 214c12 12 18 32 12 52-16 2-28-6-34-20z" fill="#7f8fb0" />
    <ellipse cx="94" cy="142" rx="23" ry="18" fill="#eef2fa" />
    <ellipse cx="130" cy="142" rx="23" ry="18" fill="#eef2fa" />
    <Eyes x={112} y={106} gap={40} r={13} />
    <ellipse cx="112" cy="128" rx="12" ry="8.5" fill={INK} />
    <path d="M78 140l-32-6M78 150l-32 6M146 140l32-6M146 150l32 6" stroke="#7f8fb0" strokeWidth="3.6" strokeLinecap="round" />
    <Cheeks x={112} y={138} gap={58} r={10} />
  </g>
);

const Snowman = () => (
  <g strokeLinejoin="round">
    <path d="M44 186L6 158M16 166l-4-20M196 186l38-28M224 166l4-20" stroke="#8a5a34" strokeWidth="8" strokeLinecap="round" />
    <circle cx="120" cy="212" r="76" fill="#fff" stroke="#b9cde6" strokeWidth="4" />
    <circle cx="120" cy="106" r="62" fill="#fff" stroke="#b9cde6" strokeWidth="4" />
    <path d="M70 34h100v34H70z" fill="#3a4370" />
    <path d="M78 0h84l8 48H70z" fill="#3a4370" />
    <path d="M72 38h96v14H72z" fill="#e8505b" />
    <path d="M50 62h140" stroke="#3a4370" strokeWidth="13" strokeLinecap="round" />
    <Eyes y={98} gap={24} r={9.5} />
    <path d="M114 106l52 12-52 10z" fill="#ff8a3d" />
    <Smile y={138} w={15} s={5} />
    <Cheeks y={126} gap={44} r={10} />
    <path d="M62 160c38 18 78 18 116 0l4 18c-40 20-84 20-124 0z" fill="#46b98a" />
    <path d="M78 178l-10 46 26 4 8-44z" fill="#46b98a" />
    <Dots at={[[120, 206], [120, 234], [120, 260]]} r={7} c="#3a4370" />
  </g>
);

const Antlers = ({ c }: { c: string }) => (
  <Mirror>
    <path d="M86 46C78 24 66 10 46 2M74 26c-14 0-24-4-32-12M82 38C62 40 48 36 38 28" fill="none" stroke={c} strokeWidth="11" strokeLinecap="round" />
  </Mirror>
);

const Reindeer = () => (
  <Critter
    fur="#b98256"
    line="#85552f"
    tummy="#f5e1c8"
    back={
      <>
        <Antlers c="#e0b878" />
        <Mirror>
          <path d="M44 96C22 98 8 88 2 72c20-8 40-2 50 12z" fill="#b98256" />
        </Mirror>
      </>
    }
  >
    <path d="M78 152c0-20 18-28 42-28s42 8 42 28-18 36-42 36-42-16-42-36z" fill="#f5e1c8" />
    <Eyes y={112} gap={42} r={10} />
    <circle cx="120" cy="140" r="16" fill="#f0483f" />
    <circle cx="114" cy="134" r="5" fill="#fff" opacity="0.8" />
    <Smile y={166} w={12} s={4.5} />
    <Cheeks y={146} gap={62} />
    <path d="M72 198q48 24 96 0" stroke="#46b98a" strokeWidth="13" strokeLinecap="round" fill="none" />
  </Critter>
);

const Walrus = () => (
  <g strokeLinejoin="round">
    <path d="M190 244c16-22 32-28 50-24-4 14-10 20-18 26 6 10 8 18 6 30-20 0-34-10-38-32z" fill="#8d5f4a" />
    <path d="M14 206C14 110 54 46 116 46s104 64 104 160c0 54-40 78-104 78S14 260 14 206z" fill="#b5806a" />
    <path d="M52 222c20 30 108 30 128 0 8 26 4 46-8 54-30 8-82 8-112 0-12-8-16-28-8-54z" fill="#e3bda9" />
    <path d="M18 218c-20 12-26 34-18 54 20 2 36-6 44-22zM214 218c14 12 20 34 12 50-18 2-32-6-38-20z" fill="#8d5f4a" />
    <path d="M86 168v54c0 8 16 8 18 0l4-54zM146 168v54c0 8-16 8-18 0l-4-54z" fill="#fff" />
    <ellipse cx="90" cy="152" rx="36" ry="28" fill="#e3bda9" />
    <ellipse cx="142" cy="152" rx="36" ry="28" fill="#e3bda9" />
    <Dots at={[[74, 150], [86, 162], [94, 148], [138, 148], [146, 162], [158, 150]]} r={3.2} c="#8d5f4a" />
    <ellipse cx="116" cy="128" rx="16" ry="11" fill={INK} />
    <Eyes x={116} y={102} gap={36} r={10} />
    <Cheeks x={116} y={126} gap={62} />
  </g>
);

/* ── Dinosaurs ───────────────────────────────────────────── */

const Trex = () => (
  <Critter
    fur="#7ed07a"
    line="#3f9a4c"
    tummy="#eaf8c9"
    back={
      <>
        <path d="M160 226c38 10 62 2 78-26-2 44-26 74-74 70z" fill="#7ed07a" />
        <path d="M60 60l4-34 28 16 18-32 22 30 26-20 4 36z" fill="#ff9a45" />
      </>
    }
  >
    <Dots at={[[52, 92, 9], [70, 74, 6], [186, 88, 8], [170, 70, 5]]} r={6} c="#3f9a4c" o={0.5} />
    <path d="M48 148c0-20 30-28 72-28s72 8 72 28-30 40-72 40-72-20-72-40z" fill="#a9e49c" />
    <Dots at={[[104, 132], [136, 132]]} r={4.5} c="#3f9a4c" />
    <path d="M66 150q54 30 108 0" fill="none" stroke={INK} strokeWidth="4.5" strokeLinecap="round" />
    <path d="M86 159l7 12 8-9zM112 164l8 12 8-12zM139 162l8 9 7-12z" fill="#fff" />
    <Eyes y={100} gap={44} r={11} />
    <Cheeks y={140} gap={78} r={10} />
  </Critter>
);

const LongNeck = () => (
  <g strokeLinecap="round" strokeLinejoin="round">
    <path d="M176 216c34 0 46 14 64 40-30 6-54 2-74-12z" fill="#62b8e8" />
    <path d="M86 238v32M166 238v32" stroke="#3f94c4" strokeWidth="31" />
    <path d="M112 244v28M144 244v28" stroke="#62b8e8" strokeWidth="31" />
    <path d="M100 210C72 180 80 130 78 92" stroke="#62b8e8" strokeWidth="46" fill="none" />
    <ellipse cx="134" cy="212" rx="66" ry="50" fill="#62b8e8" />
    <path d="M80 232c20 22 88 22 108 0-6 20-28 30-54 30s-48-10-54-30z" fill="#d8f0fc" />
    <path d="M14 78c0-34 24-54 60-54s60 22 60 52c0 32-26 48-60 48S14 106 14 78z" fill="#62b8e8" />
    <Dots at={[[132, 186, 13], [164, 198, 10], [150, 222, 7], [100, 156, 7], [86, 138, 5]]} r={8} c="#3f94c4" o={0.55} />
    <path d="M104 24l14-18 6 22 18-4-8 20" fill="#ffb62e" />
    <Eyes x={68} y={70} gap={26} r={11} />
    <Smile x={60} y={94} w={14} s={5} />
    <Cheeks x={66} y={94} gap={40} r={9} />
  </g>
);

const Stego = () => (
  <g strokeLinecap="round" strokeLinejoin="round">
    <path d="M70 144l8-44 34 22 8-48 36 34 24-36 14 50 34-6-8 46z" fill="#ffb62e" />
    <path d="M190 206c24 0 38-6 50-24 2 40-20 62-60 64z" fill="#ef7f9e" />
    <path d="M224 198l16-16M232 212l20-8" stroke="#ffe3b0" strokeWidth="8" />
    <path d="M104 244v28M178 244v28" stroke="#d25f80" strokeWidth="32" />
    <path d="M60 214c0-50 36-84 84-84s78 34 78 80c0 34-32 50-80 50s-82-12-82-46z" fill="#ef7f9e" />
    <Dots at={[[132, 160, 10], [168, 168, 13], [148, 196, 8], [194, 200, 8]]} r={8} c="#d25f80" o={0.6} />
    <path d="M4 200c0-30 22-48 52-48s50 18 50 48c0 28-22 44-50 44S4 228 4 200z" fill="#f59ab4" />
    <Eyes x={54} y={192} gap={23} r={10} />
    <Smile x={50} y={212} w={12} s={5} />
    <Cheeks x={54} y={214} gap={36} r={8} c="#e8446e" />
  </g>
);

const Tricera = () => (
  <Critter
    fur="#b39af0"
    line="#7a5fc4"
    tummy="#eee6ff"
    back={
      <>
        <path d="M160 232c36 8 58 0 72-24 0 40-24 66-68 62z" fill="#b39af0" />
        <g fill="#ffd98a">
          {Array.from({ length: 9 }, (_, i) => {
            const a = Math.PI + (i / 8) * Math.PI;
            return <circle key={i} cx={120 + Math.cos(a) * 104} cy={118 + Math.sin(a) * 100} r="17" />;
          })}
        </g>
        <path d="M16 122C16 58 60 18 120 18s104 40 104 104z" fill="#8f73dc" />
      </>
    }
  >
    <path d="M66 70c-10-20-10-38-4-52 18 8 28 24 32 42zM174 70c10-20 10-38 4-52-18 8-28 24-32 42z" fill="#fff6df" stroke="#d9b870" strokeWidth="4" />
    <path d="M72 150c0-18 20-26 48-26s48 8 48 26-20 40-48 40-48-22-48-40z" fill="#d3c2fa" />
    <path d="M108 126l12-30 12 30z" fill="#fff6df" stroke="#d9b870" strokeWidth="4" />
    <Eyes y={108} gap={44} r={10.5} />
    <Smile y={158} w={16} s={5} />
    <Cheeks y={142} gap={66} />
  </Critter>
);

const Ptero = () => (
  <g strokeLinejoin="round" strokeLinecap="round">
    <Mirror>
      <path d="M96 168C66 120 34 100-4 102c4 26 10 40 16 50 10-4 20-2 26 6 0 14 6 24 14 32 10-6 18-4 24 4 2 14 10 22 22 26z" fill="#ffa860" stroke="#e07a2c" strokeWidth="4" />
    </Mirror>
    <path d="M102 254v22M138 254v22" stroke="#e07a2c" strokeWidth="9" />
    <path d="M74 206c0-32 18-50 46-50s46 18 46 50-18 54-46 54-46-22-46-54z" fill="#ffc084" />
    <path d="M132 64c12-30 34-44 64-46-2 30-18 52-44 70z" fill="#e8505b" />
    <path d="M58 108c0-36 24-58 62-58s62 22 62 58-24 56-62 56-62-20-62-56z" fill="#ffa860" />
    <path d="M84 128c0-10 72-10 72 0 0 14-18 46-36 60-18-14-36-46-36-60z" fill="#ffe0a8" stroke="#e0a84a" strokeWidth="4" />
    <path d="M88 136q32 14 64 0" fill="none" stroke={INK} strokeWidth="4" />
    <Eyes y={100} gap={32} r={11} />
    <Cheeks y={122} gap={48} r={9} />
  </g>
);

const DinoEgg = () => (
  <g strokeLinejoin="round">
    <path d="M62 138c-6-64 18-98 58-98s64 34 58 98z" fill="#5cc8b4" />
    <path d="M84 48l4-28 20 14 14-26 14 26 20-14 4 28z" fill="#ff8a6b" />
    <Eyes y={96} gap={28} r={12} />
    <OpenMouth y={116} w={15} />
    <Cheeks y={116} gap={44} r={9} />
    <path d="M30 186c0-18 4-34 10-50l22 18 20-24 20 24 18-24 18 24 20-24 20 24 22-18c6 16 10 32 10 50 0 64-38 100-90 100s-90-36-90-100z" fill="#fff4dd" stroke="#e0c898" strokeWidth="4" />
    <Dots at={[[72, 194, 14], [120, 182, 10], [166, 204, 16], [104, 236, 15], [150, 254, 9], [62, 240, 8]]} r={10} c="#ffb7a0" />
    <path d="M58 150c-12-2-18 6-16 16M182 150c12-2 18 6 16 16" stroke="#5cc8b4" strokeWidth="17" strokeLinecap="round" fill="none" />
  </g>
);

/* ── Friendly monsters ───────────────────────────────────── */

const MonsterOne = () => (
  <g strokeLinejoin="round">
    <path d="M60 62C44 48 40 28 46 10c20 6 34 20 40 38zM180 62c16-14 20-34 14-52-20 6-34 20-40 38z" fill="#ffd14f" />
    <path d="M30 170C10 176 0 196 2 216M210 170c20 6 30 26 28 46" stroke="#46c3a0" strokeWidth="19" strokeLinecap="round" fill="none" />
    <path d="M24 150C24 84 62 42 120 42s96 42 96 108v120c0 18-24 18-28 2-6 18-30 18-34 0-6 18-30 18-34 0-4 18-28 18-34 0-4 18-28 18-34 0-4 16-28 16-28-2z" fill="#5fd6b4" />
    <circle cx="120" cy="120" r="44" fill="#fff" />
    <circle cx="120" cy="124" r="25" fill="#5f6fd6" />
    <Eyes y={124} gap={0} r={15} />
    <path d="M74 190q46 46 92 0z" fill="#b7354c" stroke={INK} strokeWidth="4" />
    <path d="M88 192l8 13 9-11zM134 194l9 12 9-14z" fill="#fff" />
    <Cheeks y={180} gap={66} />
  </g>
);

const MonsterFluff = () => (
  <g>
    <path d="M92 270v14M148 270v14" stroke="#8f3f9e" strokeWidth="23" strokeLinecap="round" />
    <path d={starPath(120, 160, 104, 0.86).replace('z', '') + 'z'} fill="#d583e6" stroke="#d583e6" strokeWidth="30" strokeLinejoin="round" />
    <g fill="#d583e6">{woolAt(120, 158, 92, 92, 18, 22)}</g>
    <Antennae y={56} c="#8f3f9e" tip="#ffd14f" />
    <path d="M54 152c0-36 26-54 66-54s66 18 66 54-26 64-66 64-66-28-66-64z" fill="#fbe6ff" />
    <Eyes y={144} gap={30} r={14} />
    <path d="M92 174q28 24 56 0" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" />
    <path d="M108 182h12v12h-12z" fill="#fff" stroke="#8f3f9e" strokeWidth="3" />
    <Cheeks y={168} gap={50} />
  </g>
);

const MonsterTall = () => (
  <g strokeLinejoin="round">
    <path d="M82 66L66 22M120 56V10M158 66l16-44" stroke="#e8702a" strokeWidth="9" strokeLinecap="round" />
    {[[66, 24], [120, 14], [174, 24]].map(([x, y]) => (
      <g key={x}>
        <circle cx={x} cy={y} r="24" fill="#fff" stroke="#ff9a45" strokeWidth="7" />
        <Eyes x={x} y={y + 1} gap={0} r={11} />
      </g>
    ))}
    <path d="M48 174c-22-2-36-18-40-38M192 174c22-2 36-18 40-38" stroke="#ff9a45" strokeWidth="18" strokeLinecap="round" fill="none" />
    <path d="M46 130c0-46 28-74 74-74s74 28 74 74v126c0 20-16 30-34 30s-22-14-40-14-22 14-40 14-34-10-34-30z" fill="#ff9a45" />
    <path d="M48 196h144v20H48zM48 234h144v20H48z" fill="#ffc084" />
    <path d="M78 118q42 60 84 0z" fill="#8f1f2d" stroke={INK} strokeWidth="4" />
    <path d="M90 120l9 15 10-14zM131 121l10 14 9-15z" fill="#fff" />
    <path d="M102 146q18-10 36 0-18 14-36 0z" fill="#ff8fa3" />
    <Cheeks y={112} gap={58} c="#f0483f" />
  </g>
);

const MonsterBat = () => (
  <g strokeLinejoin="round">
    <Mirror>
      <path d="M50 154C26 118 6 108-8 112c-4 24 0 42 8 58 8-2 14 0 18 8 0 12 4 20 10 26 8-4 16-2 24 6z" fill="#3f57b8" />
      <path d="M62 76C48 52 50 32 58 18c20 8 34 22 40 40z" fill="#5f7cf0" />
    </Mirror>
    <path d="M90 268v14M150 268v14" stroke="#3f57b8" strokeWidth="21" strokeLinecap="round" />
    <path d="M30 168c0-64 36-106 90-106s90 42 90 106c0 66-36 106-90 106s-90-40-90-106z" fill="#7a94f7" />
    <ellipse cx="120" cy="226" rx="48" ry="38" fill="#c3d0ff" />
    <circle cx="90" cy="130" r="26" fill="#fff" />
    <circle cx="150" cy="130" r="20" fill="#fff" />
    <Eyes x={91} y={132} gap={0} r={15} />
    <Eyes x={149} y={132} gap={0} r={11} />
    <path d="M86 170q34 24 68 0" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" />
    <path d="M98 177l7 14 9-10zM128 181l9 10 7-14z" fill="#fff" />
    <Cheeks y={162} gap={62} />
  </g>
);

const MonsterBlob = () => (
  <g strokeLinejoin="round">
    <path d="M120 24c4 24 22 34 42 46 36 22 58 58 58 112 0 24 20 34 18 62-2 30-30 42-118 42S4 274 2 244c-2-28 18-38 18-62 0-54 22-90 58-112 20-12 38-22 42-46z" fill="#c4de4f" />
    <Dots at={[[66, 122, 11], [52, 152, 7], [184, 132, 12], [172, 106, 7], [60, 236, 12], [182, 240, 10]]} r={8} c="#95b52a" />
    <circle cx="90" cy="148" r="23" fill="#fff" />
    <circle cx="150" cy="148" r="23" fill="#fff" />
    <circle cx="120" cy="104" r="20" fill="#fff" />
    <Eyes y={150} gap={29} r={13} />
    <Eyes y={106} gap={0} r={11} />
    <path d="M76 192q44 50 88 0z" fill="#b7354c" stroke={INK} strokeWidth="4" />
    <path d="M112 194h16v11a8 8 0 01-16 0z" fill="#fff" />
    <Cheeks y={186} gap={66} c="#ff8a5c" />
  </g>
);

const MonsterSquare = () => (
  <g strokeLinejoin="round">
    <path d="M62 62l10-40 20 26 12-34 16 32 16-32 12 34 20-26 10 40z" fill="#ffd14f" />
    <path d="M38 190c-20 0-32-14-34-34M202 190c20 0 32 14 34 34" stroke="#c93a5c" strokeWidth="19" strokeLinecap="round" fill="none" />
    <rect x="66" y="246" width="34" height="40" rx="14" fill="#c93a5c" />
    <rect x="140" y="246" width="34" height="40" rx="14" fill="#c93a5c" />
    <rect x="34" y="54" width="172" height="212" rx="40" fill="#f2607f" />
    <path d="M60 104h50v34a25 25 0 01-50 0zM130 104h50v34a25 25 0 01-50 0z" fill="#fff" />
    <Eyes y={134} gap={35} r={13} />
    <path d="M56 102h58M126 102h58" stroke="#c93a5c" strokeWidth="11" strokeLinecap="round" />
    <path d="M72 188h96v14c0 20-20 32-48 32s-48-12-48-32z" fill="#8f1f2d" stroke={INK} strokeWidth="4" />
    <path d="M82 190h18v12H82zM111 190h18v12h-18zM140 190h18v12h-18z" fill="#fff" />
    <Cheeks y={172} gap={66} c="#ffd0da" />
  </g>
);

/* ── Magic land ──────────────────────────────────────────── */

const Unicorn = () => (
  <Critter
    fur="#ffffff"
    line="#c3aee6"
    tummy="#f6f0ff"
    limbs="#ffd3e6"
    back={
      <>
        <path d="M164 246c44 24 78-4 66-54-18 4-28 14-32 28-10 14-22 18-38 14z" fill="#ff9fbe" />
        <path d="M196 256c22-8 34-32 30-62-12 6-18 14-20 26z" fill="#7fd0f0" stroke="none" />
        <PointEars c="#ffffff" inner="#ffc7dd" />
        <path d="M176 60c44 14 62 62 48 120-14-2-24-8-30-20z" fill="#b99cf8" />
      </>
    }
  >
    <path d="M106 48L120-14l14 62z" fill="#ffd14f" stroke="#e0a12c" strokeWidth="4" />
    <path d="M111 28l17 6M115 10l10 4" stroke="#e0a12c" strokeWidth="4" strokeLinecap="round" />
    <path d="M134 42c38 0 70 22 78 62-26 0-44-8-56-22-4 10-10 14-20 16 2-20 2-38-2-56z" fill="#ff9fbe" />
    <path d="M106 42C84 44 66 54 56 70c20 4 36 0 48-10z" fill="#7fd0f0" />
    <path d="M76 154c0-18 18-26 44-26s44 8 44 26-18 34-44 34-44-16-44-34z" fill="#ffe3ee" />
    <Eyes y={120} gap={44} kind="happy" r={11} />
    <Dots at={[[108, 148], [132, 148]]} r={3.6} c="#d98aa8" />
    <Smile y={162} w={11} s={4.5} />
    <Cheeks y={146} gap={62} />
  </Critter>
);

const Dragon = () => (
  <Critter
    fur="#5fcf9f"
    line="#2c9a6c"
    tummy="#fff0b8"
    back={
      <>
        <Mirror>
          <path d="M70 214C40 178 14 170-10 178c0 20 4 34 10 46 10-2 18 2 22 12 12-4 22 0 28 12z" fill="#ff9a6b" />
          <path d="M76 54C60 42 52 24 54 4c22 6 38 20 46 40z" fill="#ffe0a0" />
        </Mirror>
        <path d="M106 42l14-32 14 32z" fill="#ff9a6b" />
      </>
    }
  >
    <path d="M64 150c0-22 24-30 56-30s56 8 56 30-24 38-56 38-56-16-56-38z" fill="#a5ebc9" />
    <Eyes y={104} gap={42} r={11} />
    <Dots at={[[102, 138], [138, 138]]} r={5} c="#2c9a6c" />
    <path d="M88 156q32 22 64 0" fill="none" stroke={INK} strokeWidth="4.5" strokeLinecap="round" />
    <path d="M100 163l6 11 8-8z" fill="#fff" />
    <Cheeks y={138} gap={70} />
    <path d="M98 220h44M96 238h48M102 256h36" stroke="#f0cf70" strokeWidth="5" strokeLinecap="round" />
  </Critter>
);

const FrogPrince = () => (
  <g>
    <g transform="translate(0 14) scale(1 .95)">
      <FRIENDS.Frog />
    </g>
    <path d="M84 50L76 0l26 18L120-8l18 26 26-18-8 50z" fill="#ffd14f" stroke="#e0a12c" strokeWidth="4" strokeLinejoin="round" />
    <Dots at={[[120, 32, 7], [98, 34, 5], [142, 34, 5]]} r={5} c="#f2557a" />
  </g>
);

const Mermaid = () => (
  <g strokeLinejoin="round">
    <path d="M40 92C20 150 26 208 58 224c20-18 26-40 22-66h80c-4 26 2 48 22 66 32-16 38-74 18-132z" fill="#8f4fc0" />
    <path d="M76 200c-4 40 18 56 52 60 16 2 26 6 32 14 4-22 0-42-10-62z" fill="#35b8b0" />
    <path d="M146 262c14-18 38-28 66-22-6 16-16 24-28 28 10 8 14 14 14 22-24 2-44-8-52-28z" fill="#7be0d2" />
    <path d="M92 222q10 9 20 0t20 0M104 242q10 9 20 0t18 2" stroke="#7be0d2" strokeWidth="5" fill="none" strokeLinecap="round" />
    <path d="M82 180c-18 6-26 20-26 36M158 180c16-6 30-20 36-38" stroke="#e0a67c" strokeWidth="15" strokeLinecap="round" fill="none" />
    <path d="M82 172c10-8 66-8 76 0l-2 38c-18 10-54 10-72 0z" fill="#ff86a8" />
    <circle cx="120" cy="104" r="64" fill="#e8b088" />
    <path d="M54 108C48 52 78 24 120 24s72 28 66 84c-14-12-26-26-32-44-20 22-58 38-100 44z" fill="#a866d6" />
    <path d={starPath(168, 58, 18, 0.5)} fill="#ffd14f" stroke="#ffd14f" strokeWidth="6" />
    <Eyes y={114} gap={28} r={10.5} />
    <Smile y={134} w={12} s={4.5} />
    <Cheeks y={134} gap={42} r={10} />
  </g>
);

const Castle = () => (
  <g strokeLinejoin="round">
    <path d="M60 60V22l28 10-28 10M180 60V22l28 10-28 10M120 34V-6l30 11-30 11" fill="#ff9a45" stroke="#8a5a34" strokeWidth="5" strokeLinecap="round" />
    <path d="M26 112l34-58 34 58zM146 112l34-58 34 58zM82 84l38-56 38 56z" fill="#8f6be8" />
    <path d="M34 110h52v176H34zM154 110h52v176h-52z" fill="#f7c6de" />
    <path d="M88 82h64v204H88z" fill="#fddcea" />
    <path d="M72 170h16v-18h16v18h16v-18h16v18h16v-18h16v18h0v116H72z" fill="#f0aecb" />
    <path d="M96 286v-38a24 24 0 0148 0v38z" fill="#8a4f72" />
    <g fill="#8a4f72">
      <path d="M50 152v-12a10 10 0 0120 0v12zM170 152v-12a10 10 0 0120 0v12z" />
    </g>
    <Eyes y={114} gap={15} r={8} />
    <Smile y={128} w={8} />
    <Cheeks y={128} gap={24} r={6} />
    <Dots at={[[90, 200, 5], [150, 200, 5], [120, 190, 5]]} r={5} c="#fff" o={0.7} />
  </g>
);

const Wand = () => (
  <g strokeLinecap="round">
    <path d="M112 150L52 276" stroke="#8f6be8" strokeWidth="18" />
    <path d="M62 256l12 5M72 234l12 5M82 212l12 5" stroke="#ffd3e6" strokeWidth="7" />
    <path d={starPath(138, 100, 72)} fill="#ffd14f" stroke="#ffd14f" strokeWidth="32" strokeLinejoin="round" />
    <path d="M104 166c-30 6-48 24-52 44M112 176c-6 24-2 46 14 60" stroke="#ff86a8" strokeWidth="9" fill="none" />
    <Eyes x={138} y={96} gap={23} r={10.5} />
    <OpenMouth x={138} y={114} w={13} />
    <Cheeks x={138} y={116} gap={40} r={10} />
  </g>
);

/** The perahera elephant: the jungle one dressed for a procession. */
export const PeraheraElephant = () => (
  <Critter fur="#a7bbdc" line="#7188b3" tummy="#dde7f6" back={<ElephantEars c="#a7bbdc" inner="#ffc7d3" />}>
    <ElephantFace />
    <path d="M60 60c16-16 38-22 60-22s44 6 60 22c-10 30-34 44-60 66-26-22-50-36-60-66z" fill="#c5283d" stroke="#ffc94f" strokeWidth="6" />
    <path d="M120 54l12 16-12 20-12-20z" fill="#ffc94f" />
    <Dots at={[[86, 64, 6], [154, 64, 6], [102, 88, 5], [138, 88, 5], [120, 106, 5]]} r={5} c="#ffc94f" />
    <path d="M78 246c20 16 64 16 84 0" stroke="#c5283d" strokeWidth="15" strokeLinecap="round" fill="none" />
    <Dots at={[[92, 254], [120, 259], [148, 254]]} r={4.5} c="#ffc94f" />
  </Critter>
);

export const JUNGLE = { Tiger, Monkey, Elephant, Giraffe, Zebra, Hippo };
export const FARM = { Cow, Pig, Sheep, Chick, Puppy, Duck };
export const OWLS = { OwlPlain, OwlSleepy, OwlGrad, OwlBow, OwlGlasses, OwlScarf };
export const BUGS = { Ladybird, Bee, Snail, Caterpillar, Dragonfly, Mushroom };
export const BUTTERFLIES = { ButterflyPink, ButterflyBlue, ButterflyYellow, ButterflyViolet, ButterflyTeal, ButterflyOrange };
export const BIRDS = { Flamingo, Toucan, Parrot, Robin, Kingfisher, Swan };
export const SNOW = { Penguin, PolarBear, Seal, Snowman, Reindeer, Walrus };
export const DINOS = { Trex, LongNeck, Stego, Tricera, Ptero, DinoEgg };
export const MONSTERS = { MonsterOne, MonsterFluff, MonsterTall, MonsterBat, MonsterBlob, MonsterSquare };
export const MAGIC = { Unicorn, Dragon, FrogPrince, Mermaid, Castle, Wand };
