/**
 * The characters printed on the name cards. All drawn here, so there is nothing to license.
 * Each one fills a 240 × 300 box and stands on y ≈ 285.
 */
import type { ReactNode } from 'react';

export const INK = '#2e2a3b';

/* ── Faces ───────────────────────────────────────────────── */

export type EyeKind = 'open' | 'happy' | 'wink';

export function Eyes({ x = 120, y, gap = 32, r = 8.5, kind = 'open', c = INK }: { x?: number; y: number; gap?: number; r?: number; kind?: EyeKind; c?: string }) {
  const open = (cx: number) => (
    <g key={cx}>
      <circle cx={cx} cy={y} r={r} fill={c} />
      <circle cx={cx + r * 0.32} cy={y - r * 0.36} r={r * 0.34} fill="#fff" />
    </g>
  );
  const shut = (cx: number) => (
    <path key={cx} d={`M${cx - r} ${y + r * 0.4}q${r} ${-r * 1.5} ${r * 2} 0`} fill="none" stroke={c} strokeWidth={r * 0.55} strokeLinecap="round" />
  );
  return (
    <>
      {kind === 'happy' ? shut(x - gap) : open(x - gap)}
      {kind === 'open' ? open(x + gap) : shut(x + gap)}
    </>
  );
}

export const Cheeks = ({ x = 120, y, gap = 52, c = '#ff8f9c', o = 0.65, r = 12 }: { x?: number; y: number; gap?: number; c?: string; o?: number; r?: number }) => (
  <g fill={c} opacity={o}>
    <ellipse cx={x - gap} cy={y} rx={r} ry={r * 0.68} />
    <ellipse cx={x + gap} cy={y} rx={r} ry={r * 0.68} />
  </g>
);

export const Smile = ({ x = 120, y, w = 10, c = INK, s = 4 }: { x?: number; y: number; w?: number; c?: string; s?: number }) => (
  <path d={`M${x - w} ${y}q${w} ${w * 1.1} ${w * 2} 0`} fill="none" stroke={c} strokeWidth={s} strokeLinecap="round" />
);

/** The little "w" mouth under an animal's nose. */
export const Muzzle = ({ y, c = INK }: { y: number; c?: string }) => (
  <path d={`M106 ${y}q7 9 14 0q7 9 14 0`} fill="none" stroke={c} strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
);

/* ── Forest friends ──────────────────────────────────────── */

const HEAD = 'M28 122C28 66 66 40 120 40s92 26 92 82c0 50-40 70-92 70s-92-20-92-70z';

/** Shared body: feet, arms, tummy and a big round head. Ears, tail and face are passed in. */
export function Critter({
  fur,
  line,
  tummy,
  limbs = fur,
  back,
  children,
}: {
  fur: string;
  line: string;
  tummy: string;
  limbs?: string;
  /** Drawn behind everything: ears and tail. */
  back?: ReactNode;
  children: ReactNode;
}) {
  return (
    <g strokeLinejoin="round">
      <g stroke={line} strokeWidth="4">
        {back}
        <g fill={limbs}>
          <ellipse cx="64" cy="212" rx="16" ry="25" transform="rotate(32 64 212)" />
          <ellipse cx="176" cy="212" rx="16" ry="25" transform="rotate(-32 176 212)" />
          <ellipse cx="92" cy="272" rx="24" ry="15" />
          <ellipse cx="148" cy="272" rx="24" ry="15" />
        </g>
        <path d="M68 222c0-32 22-50 52-50s52 18 52 50c0 34-18 52-52 52s-52-18-52-52z" fill={fur} />
      </g>
      <ellipse cx="120" cy="232" rx="30" ry="34" fill={tummy} />
      <path d={HEAD} fill={fur} stroke={line} strokeWidth="4" />
      {children}
    </g>
  );
}

export const RoundEars = ({ c, inner, x = 70, y = 56, r = 29 }: { c: string; inner: string; x?: number; y?: number; r?: number }) => (
  <>
    {[120 - x, 120 + x].map((cx) => (
      <g key={cx}>
        <circle cx={cx} cy={y} r={r} fill={c} />
        <circle cx={cx} cy={y} r={r * 0.56} fill={inner} stroke="none" />
      </g>
    ))}
  </>
);

export const PointEars = ({ c, inner, tip }: { c: string; inner: string; tip?: string }) => (
  <>
    {[1, -1].map((s) => (
      <g key={s} transform={s < 0 ? 'translate(240 0) scale(-1 1)' : undefined}>
        <path d="M36 98C28 62 30 30 40 12c22 8 46 28 58 46z" fill={c} />
        {tip && <path d="M33 38c1-10 4-19 7-26 9 3 18 9 27 15-12 1-24 5-34 11z" fill={tip} stroke="none" />}
        <path d="M48 72c-3-16-3-28 0-36 12 6 22 15 30 24z" fill={inner} stroke="none" />
      </g>
    ))}
  </>
);

const Bear = () => (
  <Critter fur="#ffc94f" line="#e79a1c" tummy="#ffeab5" back={<RoundEars c="#ffc94f" inner="#ffeab5" />}>
    <ellipse cx="120" cy="147" rx="29" ry="23" fill="#ffeab5" />
    <Eyes y={120} gap={44} kind="happy" r={10} />
    <ellipse cx="120" cy="137" rx="9" ry="6.5" fill="#a5611a" />
    <Muzzle y={148} c="#a5611a" />
    <Cheeks y={146} gap={62} c="#ff9d6b" />
  </Critter>
);

const Bunny = () => (
  <Critter
    fur="#ffd3df"
    line="#ec86a6"
    tummy="#fff2f6"
    back={[-1, 1].map((s) => (
      <g key={s} transform={`rotate(${s * 9} ${120 + s * 40} 70)`}>
        <ellipse cx={120 + s * 40} cy="20" rx="20" ry="56" fill="#ffd3df" />
        <ellipse cx={120 + s * 40} cy="22" rx="9.5" ry="40" fill="#ff9fbb" stroke="none" />
      </g>
    ))}
  >
    <Eyes y={122} gap={42} />
    <path d="M112 134h16l-8 9z" fill="#e0557f" stroke="#e0557f" strokeWidth="4" strokeLinejoin="round" />
    <Muzzle y={149} c="#a83a5c" />
    <rect x="114" y="156" width="12" height="12" rx="2.5" fill="#fff" stroke="#ec86a6" strokeWidth="2" />
    <Cheeks y={146} gap={62} />
  </Critter>
);

const Fox = () => (
  <Critter
    fur="#ff9248"
    line="#d9631b"
    tummy="#fff3e6"
    limbs="#8a4522"
    back={
      <>
        <path d="M150 262c50 14 88-12 86-60-1-20-12-32-22-40 2 34-22 52-60 56z" fill="#ff9248" />
        <path d="M236 198c-2-18-12-29-22-36 1 14-3 25-11 34 12-3 23-2 33 2z" fill="#fff3e6" stroke="none" />
        <PointEars c="#ff9248" inner="#ffd9bd" tip="#8a4522" />
      </>
    }
  >
    <path d="M30 128c22-4 50 4 66 26 8 10 16 14 24 14s16-4 24-14c16-22 44-30 66-26-2 42-42 62-90 62s-88-20-90-62z" fill="#fff3e6" />
    <Eyes y={116} gap={42} kind="wink" />
    <ellipse cx="120" cy="150" rx="11" ry="8" fill={INK} />
    <Smile y={166} w={11} />
    <Cheeks y={150} gap={64} />
  </Critter>
);

const Panda = () => (
  <Critter fur="#ffffff" line="#4a4658" tummy="#f1f1f6" limbs="#4a4658" back={<RoundEars c="#4a4658" inner="#6d6880" />}>
    <ellipse cx="78" cy="120" rx="23" ry="27" transform="rotate(28 78 120)" fill="#4a4658" />
    <ellipse cx="162" cy="120" rx="23" ry="27" transform="rotate(-28 162 120)" fill="#4a4658" />
    <g fill="#fff">
      <circle cx="80" cy="117" r="10" />
      <circle cx="160" cy="117" r="10" />
    </g>
    <Eyes y={118} gap={39} r={6.5} />
    <ellipse cx="120" cy="140" rx="10" ry="7" fill={INK} />
    <Muzzle y={152} />
    <Cheeks y={156} gap={58} />
  </Critter>
);

const Frog = () => (
  <Critter
    fur="#8fd05a"
    line="#4f9a2c"
    tummy="#e9f8c8"
    back={
      <>
        <circle cx="72" cy="52" r="33" fill="#8fd05a" />
        <circle cx="168" cy="52" r="33" fill="#8fd05a" />
      </>
    }
  >
    {/* covers the seam where the eye bumps meet the head */}
    <circle cx="72" cy="56" r="29" fill="#8fd05a" />
    <circle cx="168" cy="56" r="29" fill="#8fd05a" />
    <circle cx="72" cy="50" r="22" fill="#fff" />
    <circle cx="168" cy="50" r="22" fill="#fff" />
    <Eyes y={51} gap={46} r={12} />
    <path d="M66 128q54 58 108 0" fill="#b7354c" stroke={INK} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M96 149q24-16 48 0-24 15-48 0z" fill="#ff8fa3" />
    <path d="M62 128q58 12 116 0" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
    <g fill="#4f9a2c">
      <circle cx="112" cy="108" r="3" />
      <circle cx="128" cy="108" r="3" />
    </g>
    <Cheeks y={122} gap={76} c="#ff9d8a" r={10} />
  </Critter>
);

const Koala = () => (
  <Critter fur="#b4bccb" line="#7d879b" tummy="#eef1f6" back={<RoundEars c="#b4bccb" inner="#ffc7d3" x={88} y={84} r={42} />}>
    <Eyes y={120} gap={42} />
    <rect x="104" y="112" width="32" height="46" rx="16" fill="#4d5263" />
    <ellipse cx="113" cy="124" rx="4" ry="7" fill="#8b92a6" />
    <Smile y={168} w={10} />
    <Cheeks y={148} gap={58} />
  </Critter>
);

const Cat = () => (
  <Critter
    fur="#c9b6f2"
    line="#8d70cf"
    tummy="#f5f0ff"
    back={
      <>
        <path d="M166 252c44 12 62-18 50-46-6-14-24-10-20 4 4 16-8 24-32 18z" fill="#c9b6f2" />
        <PointEars c="#c9b6f2" inner="#ffc7d9" />
      </>
    }
  >
    <path d="M120 44v28M98 48l5 20M142 48l-5 20" stroke="#8d70cf" strokeWidth="7" strokeLinecap="round" />
    <Eyes y={118} gap={42} r={10} />
    <path d="M113 134h14l-7 7z" fill="#ef6f97" stroke="#ef6f97" strokeWidth="4" strokeLinejoin="round" />
    <Muzzle y={148} />
    <path d="M40 132l-30-7M41 146l-31 4M200 132l30-7M199 146l31 4" stroke="#8d70cf" strokeWidth="3.4" strokeLinecap="round" />
    <Cheeks y={146} gap={58} />
  </Critter>
);

const Lion = () => (
  <Critter
    fur="#ffd372"
    line="#c9782b"
    tummy="#fff0c9"
    back={
      <>
        <path d="M168 250c30 6 46-8 46-30" fill="none" strokeWidth="9" />
        <circle cx="214" cy="212" r="13" fill="#c9782b" />
        <g fill="#d98a38">
          {Array.from({ length: 14 }, (_, i) => {
            const a = (i / 14) * Math.PI * 2;
            return <circle key={i} cx={120 + Math.cos(a) * 88} cy={112 + Math.sin(a) * 78} r="26" />;
          })}
        </g>
      </>
    }
  >
    <ellipse cx="120" cy="150" rx="31" ry="22" fill="#fff0c9" />
    <Eyes y={118} gap={42} />
    <path d="M109 133h22l-11 11z" fill="#8a4522" stroke="#8a4522" strokeWidth="4" strokeLinejoin="round" />
    <Muzzle y={151} c="#8a4522" />
    <Cheeks y={146} gap={62} c="#ff9068" />
  </Critter>
);

/* ── Under the sea ───────────────────────────────────────── */

const Octopus = () => (
  <g>
    <g fill="none" stroke="#e8608f" strokeWidth="29" strokeLinecap="round">
      <path d="M62 150c-6 46-44 44-42 84" />
      <path d="M92 172c0 44-28 48-22 92" />
      <path d="M148 172c0 44 28 48 22 92" />
      <path d="M178 150c6 46 44 44 42 84" />
      <path d="M120 176v90" />
    </g>
    <g fill="#ffc3d6">
      {[[24, 222], [34, 202], [72, 254], [74, 234], [120, 256], [120, 236], [168, 254], [166, 234], [216, 222], [206, 202]].map(([x, y]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r="5" />
      ))}
    </g>
    <path d="M34 112C34 56 72 22 120 22s86 34 86 90c0 46-38 72-86 72s-86-26-86-72z" fill="#f77ba6" />
    <path d="M62 78c8-20 22-30 38-34" fill="none" stroke="#ffc3d6" strokeWidth="9" strokeLinecap="round" />
    <Eyes y={112} gap={36} r={12} />
    <Smile y={134} w={13} s={5} />
    <Cheeks y={136} gap={60} c="#d13f74" o={0.5} r={13} />
  </g>
);

const Whale = () => (
  <g>
    <g fill="#bfe9ff">
      <path d="M88 66C84 44 70 32 52 34c0 20 14 32 36 32zM94 66c4-22 18-34 36-32 0 20-14 32-36 32z" />
      <path d="M84 58h14v34H84z" />
    </g>
    <path d="M176 196c20-16 26-40 22-68-20 2-36-8-40-30 20-6 38 0 48 16 6-18 20-28 40-28 2 24-12 40-32 44 8 46-6 92-48 112z" fill="#3f6fc4" />
    <path d="M4 190c0-62 40-104 98-104 50 0 78 30 98 70l-4 60c-20 34-58 52-100 52-56 0-92-30-92-78z" fill="#5b8fe3" />
    <path d="M6 204c30 14 62 16 92 8 22-6 40-2 54 14 8 9 18 12 28 10-22 22-52 32-84 32-50 0-84-24-90-64z" fill="#eaf5ff" />
    <path d="M36 224c10 14 22 24 36 30M66 224c8 14 18 24 32 30M96 220c8 12 18 22 30 28" fill="none" stroke="#b9d3f2" strokeWidth="5" strokeLinecap="round" />
    <path d="M124 214c18 6 34 22 34 40-22 0-38-10-46-28z" fill="#3f6fc4" />
    <Eyes x={72} y={168} gap={34} r={10} />
    <Smile x={72} y={184} w={12} s={5} c="#234a8c" />
    <Cheeks x={72} y={188} gap={50} o={0.8} />
  </g>
);

const Jellyfish = () => (
  <g>
    <g fill="none" strokeLinecap="round" strokeWidth="13">
      <path d="M58 150c-18 30 16 50-2 80-8 14-4 26 4 34" stroke="#a98bf0" />
      <path d="M90 156c-14 30 14 50 0 84-5 12-2 24 4 32" stroke="#c9b3ff" />
      <path d="M120 156c14 30-14 56 0 88 4 12 2 22-2 30" stroke="#a98bf0" />
      <path d="M150 156c-14 30 14 50 0 84-5 12-2 24 4 32" stroke="#c9b3ff" />
      <path d="M182 150c18 30-16 50 2 80 8 14 4 26-4 34" stroke="#a98bf0" />
    </g>
    <path d="M26 138C26 72 66 30 120 30s94 42 94 108c0 26-18 30-32 18-14 20-38 20-48 4-8 14-22 14-30 0-10 16-34 16-48-4-14 12-30 8-30-18z" fill="#b99cf8" />
    <path d="M52 92c8-18 22-30 40-36" fill="none" stroke="#e4d8ff" strokeWidth="9" strokeLinecap="round" />
    <g fill="#e4d8ff">
      <circle cx="150" cy="60" r="8" />
      <circle cx="176" cy="82" r="6" />
      <circle cx="128" cy="50" r="4.5" />
    </g>
    <Eyes y={116} gap={36} r={11} />
    <Smile y={132} w={11} s={5} />
    <Cheeks y={136} gap={58} c="#f2709c" />
  </g>
);

const Clownfish = () => (
  <g>
    <path d="M176 158c22-40 44-54 60-50 4 26-6 40-14 52 10 12 18 28 14 54-18 2-40-16-60-56z" fill="#ff7a2f" />
    <path d="M86 84c20-38 62-42 84-20 2 20-6 34-18 44zM96 232c10 26 36 34 56 24 2-18-6-30-18-38z" fill="#ff7a2f" />
    <clipPath id="nc-fish">
      <path d="M4 160c10-50 54-84 100-84 48 0 84 38 96 84-12 46-48 84-96 84-46 0-90-34-100-84z" />
    </clipPath>
    <g clipPath="url(#nc-fish)">
      <rect y="70" width="210" height="180" fill="#ff9a45" />
      <path d="M92 66c22 60 22 130 0 188h30c22-58 22-128 0-188zM164 66c16 60 16 130 0 188h20V66z" fill="#fff" />
      <path d="M4 200c50 36 120 44 190 10v50H4z" fill="#f47a26" opacity="0.35" />
    </g>
    <path d="M124 172c20-6 38 2 46 18-16 12-36 10-48-4z" fill="#ff7a2f" />
    <circle cx="58" cy="142" r="20" fill="#fff" />
    <Eyes x={54} y={142} gap={0} r={12} />
    <path d="M14 176c12 12 26 14 38 6" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" />
    <ellipse cx="70" cy="180" rx="13" ry="9" fill="#f2557a" opacity="0.55" />
  </g>
);

const Turtle = () => (
  <g>
    <g fill="#9ad36a">
      <path d="M100 214c-20 8-40 34-38 58 22 4 46-12 58-40zM184 206c22 4 44 24 48 46-22 10-46 0-62-24zM214 184c12-2 22 2 28 12-10 8-24 8-34 0z" />
      <path d="M74 128c10 26 8 62-16 72-30 10-58-10-58-42 0-30 22-50 46-48 12 0 22 6 28 18z" />
    </g>
    <path d="M62 206c-6-70 34-122 86-122 50 0 82 50 76 112-40 26-118 30-162 10z" fill="#2f9e7f" />
    <path d="M62 206c44 20 122 16 162-10 4 8 2 18-6 22-44 24-110 26-150 8-8-4-10-12-6-20z" fill="#f0d58a" />
    <g fill="#5cc4a2">
      <path d="M122 112l26-10 26 10 4 28-30 14-30-14z" />
      <path d="M80 162l28-14 30 16-2 34c-22 2-44 0-60-6zM158 164l30-16 24 12 2 26c-16 8-36 12-54 12z" />
    </g>
    <Eyes x={34} y={148} gap={17} r={8.5} />
    <Smile x={32} y={164} w={9} c="#2f6b3c" />
    <Cheeks x={34} y={168} gap={25} r={8} />
  </g>
);

const Crab = () => (
  <g>
    <g fill="none" stroke="#d8432f" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round">
      <path d="M52 218l-28 14-6 24M66 238l-22 20-2 20M188 218l28 14 6 24M174 238l22 20 2 20" />
      <path d="M50 180c-18-8-26-24-24-44M190 180c18-8 26-24 24-44" strokeWidth="15" />
      <path d="M96 150v-34M144 150v-34" strokeWidth="9" />
    </g>
    {[1, -1].map((s) => (
      <path key={s} transform={s < 0 ? 'translate(240 0) scale(-1 1)' : undefined} d="M28 142c-24-6-34-34-20-60 8-14 22-20 32-18l-12 30 26-20c12 14 14 36 2 52-8 11-18 16-28 16z" fill="#f2604b" />
    ))}
    <path d="M30 200c0-38 38-62 90-62s90 24 90 62-38 58-90 58-90-20-90-58z" fill="#f2604b" />
    <path d="M58 172c10-10 26-17 44-19" fill="none" stroke="#ffb3a5" strokeWidth="8" strokeLinecap="round" />
    <circle cx="96" cy="106" r="20" fill="#fff" />
    <circle cx="144" cy="106" r="20" fill="#fff" />
    <Eyes y={106} gap={22} r={11.5} />
    <path d="M94 202q26 34 52 0z" fill="#8f1f2d" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
    <Cheeks y={206} gap={56} c="#b7261f" o={0.45} r={13} />
  </g>
);

const Puffer = () => (
  <g>
    <g fill="#f0a92b">
      {Array.from({ length: 16 }, (_, i) => (
        <path key={i} d="M106 70l14-28 14 28z" transform={`rotate(${i * 22.5} 120 160)`} />
      ))}
      <path d="M204 150c14-18 28-22 36-16 2 12-2 20-6 28 4 8 6 18 2 28-12 2-24-6-34-22z" />
    </g>
    <circle cx="120" cy="160" r="94" fill="#ffd14f" />
    <path d="M28 176c50 22 134 22 184 0-6 46-44 78-92 78s-86-32-92-78z" fill="#fff6dc" />
    <g fill="#f0a92b">
      <circle cx="84" cy="98" r="8" />
      <circle cx="112" cy="84" r="6" />
      <circle cx="146" cy="90" r="9" />
      <circle cx="172" cy="112" r="6" />
    </g>
    <circle cx="80" cy="144" r="24" fill="#fff" />
    <circle cx="160" cy="144" r="24" fill="#fff" />
    <Eyes y={146} gap={38} r={14} />
    <ellipse cx="120" cy="182" rx="11" ry="9" fill="#e0604b" />
    <ellipse cx="120" cy="182" rx="5" ry="4" fill="#8f1f2d" />
    <Cheeks y={180} gap={62} />
  </g>
);

export const starPath = (cx: number, cy: number, r: number, inner = 0.52) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const q = i % 2 ? r * inner : r;
    return `${i ? 'L' : 'M'}${(cx + Math.cos(a) * q).toFixed(1)} ${(cy + Math.sin(a) * q).toFixed(1)}`;
  }).join('') + 'z';

const Starfish = () => (
  <g>
    <path d={starPath(120, 166, 92)} fill="#ff9f7a" stroke="#ff9f7a" strokeWidth="46" strokeLinejoin="round" />
    <g fill="#ffd0bb">
      {[[120, 66], [120, 88], [32, 138], [52, 144], [208, 138], [188, 144], [64, 236], [76, 220], [176, 236], [164, 220]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i % 2 ? 5 : 7} />
      ))}
    </g>
    <Eyes y={158} gap={28} r={11} kind="wink" />
    <path d="M104 178q16 24 32 0z" fill="#b7354c" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
    <Cheeks y={180} gap={50} c="#f2557a" />
  </g>
);

/* ── Outer space ─────────────────────────────────────────── */

const Rocket = () => (
  <g transform="rotate(14 120 150)">
    <path d="M96 226c-4 26 8 44 24 62 16-18 28-36 24-62z" fill="#ff7a2f" />
    <path d="M106 226c-2 16 5 28 14 38 9-10 16-22 14-38z" fill="#ffd14f" />
    <path d="M72 150c-26 14-38 42-34 78l44-18zM168 150c26 14 38 42 34 78l-44-18z" fill="#e8505b" />
    <path d="M120 8c38 30 56 74 56 122 0 36-8 70-24 96H88c-16-26-24-60-24-96C64 82 82 38 120 8z" fill="#fff" />
    <path d="M120 8c20 16 35 36 44 60H76c9-24 24-44 44-60z" fill="#e8505b" />
    <path d="M70 178h100c-4 18-10 34-18 48H88c-8-14-14-30-18-48z" fill="#4f7be0" />
    <circle cx="120" cy="122" r="35" fill="#4f7be0" />
    <circle cx="120" cy="122" r="26" fill="#bfe4ff" />
    <Eyes y={119} gap={10} r={5} />
    <Smile y={129} w={6} s={3} />
  </g>
);

const Astronaut = () => (
  <g>
    <rect x="62" y="158" width="116" height="84" rx="22" fill="#9aa5c4" />
    <g fill="#f4f6fc" stroke="#aab4d0" strokeWidth="4">
      <ellipse cx="54" cy="202" rx="18" ry="32" transform="rotate(28 54 202)" />
      <ellipse cx="196" cy="168" rx="18" ry="32" transform="rotate(38 196 168)" />
      <rect x="80" y="236" width="36" height="46" rx="16" />
      <rect x="124" y="236" width="36" height="46" rx="16" />
      <path d="M72 206c0-28 18-40 48-40s48 12 48 40c0 34-16 50-48 50s-48-16-48-50z" />
    </g>
    <g fill="#ff8a3d">
      <rect x="80" y="266" width="36" height="17" rx="8" />
      <rect x="124" y="266" width="36" height="17" rx="8" />
    </g>
    <rect x="97" y="202" width="46" height="28" rx="7" fill="#dfe5f5" />
    <circle cx="109" cy="216" r="5" fill="#e8505b" />
    <circle cx="122" cy="216" r="5" fill="#ffd14f" />
    <circle cx="134" cy="216" r="4" fill="#3fbf9b" />
    <circle cx="120" cy="100" r="84" fill="#f4f6fc" stroke="#aab4d0" strokeWidth="4" />
    <rect x="24" y="82" width="18" height="38" rx="9" fill="#ff8a3d" />
    <rect x="198" y="82" width="18" height="38" rx="9" fill="#ff8a3d" />
    <path d="M56 104c0-34 24-50 64-50s64 16 64 50-24 48-64 48-64-14-64-48z" fill="#27346f" />
    <clipPath id="nc-visor">
      <path d="M56 104c0-34 24-50 64-50s64 16 64 50-24 48-64 48-64-14-64-48z" />
    </clipPath>
    <g clipPath="url(#nc-visor)">
      <ellipse cx="120" cy="116" rx="46" ry="44" fill="#d99a6c" />
      <path d="M70 108c2-36 24-46 50-46s48 10 50 46c-10-18-24-24-38-24-22 2-46 4-62 24z" fill="#3b2419" />
    </g>
    <Eyes y={114} gap={20} r={7} />
    <Smile y={128} w={9} />
    <Cheeks y={128} gap={32} r={8} />
    <path d="M70 92c4-14 13-22 26-26" fill="none" stroke="#fff" strokeOpacity="0.8" strokeWidth="6" strokeLinecap="round" />
  </g>
);

const Alien = () => (
  <g>
    <g stroke="#4fae5c" strokeWidth="8" strokeLinecap="round" fill="none">
      <path d="M84 44C78 26 68 18 56 14M156 44c6-18 16-26 28-30" />
      <path d="M78 206c-24 2-38 16-42 36M162 206c24 0 36-16 42-34" strokeWidth="17" stroke="#7ddc7f" />
    </g>
    <circle cx="54" cy="14" r="12" fill="#ffd14f" />
    <circle cx="186" cy="14" r="12" fill="#ffd14f" />
    <path d="M80 224c0-36 14-52 40-52s40 16 40 52c0 40-12 58-40 58s-40-18-40-58z" fill="#7ddc7f" />
    <ellipse cx="96" cy="276" rx="22" ry="11" fill="#4fae5c" />
    <ellipse cx="144" cy="276" rx="22" ry="11" fill="#4fae5c" />
    <ellipse cx="120" cy="230" rx="22" ry="30" fill="#d5f7c8" />
    <path d="M20 106c0-46 42-74 100-74s100 28 100 74-52 86-100 86-100-40-100-86z" fill="#7ddc7f" />
    <g fill="#4fae5c" opacity="0.55">
      <circle cx="48" cy="84" r="8" />
      <circle cx="62" cy="66" r="5" />
      <circle cx="194" cy="90" r="7" />
    </g>
    <circle cx="80" cy="112" r="23" fill="#fff" />
    <circle cx="160" cy="112" r="23" fill="#fff" />
    <circle cx="120" cy="76" r="23" fill="#fff" />
    <Eyes y={113} gap={38} r={13} />
    <Eyes y={78} gap={0} r={13} />
    <path d="M100 148q20 28 40 0z" fill="#b7354c" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
    <Cheeks y={146} gap={60} />
  </g>
);

const Planet = () => (
  <g>
    <g transform="rotate(-18 120 160)" fill="none" strokeLinecap="round">
      <path d="M36 140C4 150-10 164 0 176c18 22 222 22 240 0 10-12-4-26-36-36" stroke="#ffd98a" strokeWidth="17" />
    </g>
    <circle cx="120" cy="156" r="88" fill="#ff9a5a" />
    <clipPath id="nc-planet">
      <circle cx="120" cy="156" r="88" />
    </clipPath>
    <g clipPath="url(#nc-planet)" transform="rotate(-18 120 156)">
      <path d="M20 92c60 18 140 18 200 0v20c-60 18-140 18-200 0z" fill="#ffbd8c" />
      <path d="M20 214c60 18 140 18 200 0v34H20z" fill="#e9773a" />
    </g>
    {/* the near side of the ring passes in front */}
    <path transform="rotate(-18 120 160)" d="M0 176c18 22 222 22 240 0" fill="none" stroke="#ffe7b0" strokeWidth="17" strokeLinecap="round" />
    <Eyes y={138} gap={30} r={11.5} />
    <Smile y={154} w={12} s={5} />
    <Cheeks y={156} gap={54} c="#e2453f" o={0.5} />
  </g>
);

const Robot = () => (
  <g strokeLinejoin="round">
    <path d="M120 44V20" stroke="#5f6c93" strokeWidth="8" strokeLinecap="round" />
    <circle cx="120" cy="16" r="13" fill="#e8505b" />
    <g fill="none" stroke="#5f6c93" strokeWidth="15" strokeLinecap="round">
      <path d="M72 196c-24 2-36 16-38 38M168 196c24-2 38-18 40-42" />
    </g>
    <circle cx="33" cy="238" r="15" fill="#ffd14f" />
    <circle cx="209" cy="148" r="15" fill="#ffd14f" />
    <rect x="84" y="244" width="28" height="38" rx="9" fill="#5f6c93" />
    <rect x="128" y="244" width="28" height="38" rx="9" fill="#5f6c93" />
    <rect x="66" y="164" width="108" height="92" rx="22" fill="#46c3c9" />
    <rect x="86" y="186" width="68" height="46" rx="10" fill="#e2fbfb" />
    <path d="M96 210h12l7-13 10 24 7-11h12" fill="none" stroke="#e8505b" strokeWidth="5" strokeLinecap="round" />
    <rect x="18" y="86" width="20" height="40" rx="9" fill="#ffd14f" />
    <rect x="202" y="86" width="20" height="40" rx="9" fill="#ffd14f" />
    <rect x="32" y="42" width="176" height="126" rx="38" fill="#6fdbe0" />
    <rect x="50" y="62" width="140" height="84" rx="28" fill="#27346f" />
    <g fill="#8ef5ff">
      <circle cx="86" cy="98" r="13" />
      <circle cx="154" cy="98" r="13" />
    </g>
    <Smile y={116} w={16} s={6} c="#8ef5ff" />
    <path d="M56 54c10-5 22-6 34-6" stroke="#d9fbfc" strokeWidth="7" strokeLinecap="round" fill="none" />
  </g>
);

const Ufo = () => (
  <g>
    <path d="M78 194l-34 92h152l-34-92z" fill="#ffe08a" opacity="0.85" />
    <path d="M58 136C58 88 84 56 120 56s62 32 62 80z" fill="#c8f1ff" />
    <g stroke="#4fae5c" strokeWidth="6" strokeLinecap="round">
      <path d="M106 84l-8-14M134 84l8-14" />
    </g>
    <circle cx="97" cy="68" r="6" fill="#ffd14f" />
    <circle cx="143" cy="68" r="6" fill="#ffd14f" />
    <path d="M84 142c0-38 14-60 36-60s36 22 36 60z" fill="#7ddc7f" />
    <Eyes y={110} gap={14} r={7.5} />
    <Smile y={122} w={8} />
    <path d="M72 108c4-16 11-28 22-35" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" />
    <ellipse cx="120" cy="166" rx="116" ry="38" fill="#8f6be8" />
    <path d="M6 160c26 22 70 32 114 32s88-10 114-32c6 30-50 50-114 50S0 190 6 160z" fill="#6c49c9" />
    <ellipse cx="120" cy="140" rx="66" ry="13" fill="#b79cf7" />
    <g fill="#ffd14f">
      <circle cx="38" cy="172" r="8.5" />
      <circle cx="78" cy="184" r="8.5" />
      <circle cx="120" cy="188" r="8.5" />
      <circle cx="162" cy="184" r="8.5" />
      <circle cx="202" cy="172" r="8.5" />
    </g>
  </g>
);

const Moon = () => (
  <g>
    <path d="M150 40C84 40 34 92 34 160s50 120 116 120c24 0 44-6 62-18-52-6-88-44-88-100 0-54 36-94 88-104-18-12-38-18-62-18z" fill="#ffdf7e" />
    <g fill="#f2c34f">
      <circle cx="66" cy="124" r="9" />
      <circle cx="112" cy="252" r="11" />
      <circle cx="82" cy="222" r="6" />
      <circle cx="118" cy="72" r="7" />
    </g>
    <Eyes x={84} y={164} gap={18} r={10} kind="happy" />
    <Smile x={84} y={180} w={9} />
    <Cheeks x={84} y={184} gap={30} r={9} />
    <path d="M190 92v40" stroke="#fff" strokeWidth="3" strokeDasharray="5 6" />
    <path d={starPath(190, 162, 30, 0.5)} fill="#fff" stroke="#fff" strokeWidth="10" strokeLinejoin="round" />
    <Eyes x={190} y={162} gap={9} r={4.5} />
    <Smile x={190} y={169} w={5} s={2.6} />
  </g>
);

const Comet = () => (
  <g>
    <g fill="none" strokeWidth="19" strokeLinecap="round">
      <path d="M96 190l-72 78" stroke="#e8505b" />
      <path d="M112 206l-62 72" stroke="#ff9a45" />
      <path d="M130 216l-44 64" stroke="#46c3c9" />
    </g>
    <path d={starPath(144, 124, 78)} fill="#ffd14f" stroke="#ffd14f" strokeWidth="36" strokeLinejoin="round" />
    <path d="M122 62c5-7 11-11 19-14" stroke="#fff2c2" strokeWidth="8" strokeLinecap="round" fill="none" />
    <Eyes x={144} y={118} gap={25} r={10.5} />
    <path d="M130 136q14 22 28 0z" fill="#b7354c" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
    <Cheeks x={144} y={138} gap={44} />
  </g>
);

/* ── Small decorations ───────────────────────────────────── */

export function Flower({ x, y, s = 1, c, eye = '#fff', stem = true }: { x: number; y: number; s?: number; c: string; eye?: string; stem?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {stem && (
        <>
          <path d="M0 8v44" stroke="#8ccf6a" strokeWidth="4" strokeLinecap="round" />
          <path d="M0 50C-18 50-24 40-24 28-10 28 0 36 0 50zM0 50c18 0 24-10 24-22C10 28 0 36 0 50z" fill="#8ccf6a" />
        </>
      )}
      <g fill={c}>
        {[0, 72, 144, 216, 288].map((a) => (
          <ellipse key={a} cx="0" cy="-12.5" rx="9.5" ry="11.5" transform={`rotate(${a})`} />
        ))}
      </g>
      <circle r="7" fill={eye} />
    </g>
  );
}

export const Star = ({ x, y, r, c = '#fff', o = 1, turn = 0 }: { x: number; y: number; r: number; c?: string; o?: number; turn?: number }) => (
  <path d={starPath(0, 0, r, 0.5)} transform={`translate(${x} ${y}) rotate(${turn})`} fill={c} stroke={c} strokeWidth={r * 0.35} strokeLinejoin="round" opacity={o} />
);

/** Four-point twinkle. */
export const Twinkle = ({ x, y, r, c = '#fff', o = 1 }: { x: number; y: number; r: number; c?: string; o?: number }) => (
  <path d={`M${x} ${y - r}Q${x + r * 0.16} ${y - r * 0.16} ${x + r} ${y}Q${x + r * 0.16} ${y + r * 0.16} ${x} ${y + r}Q${x - r * 0.16} ${y + r * 0.16} ${x - r} ${y}Q${x - r * 0.16} ${y - r * 0.16} ${x} ${y - r}z`} fill={c} opacity={o} />
);

export const FRIENDS = { Bear, Bunny, Fox, Panda, Frog, Koala, Cat, Lion };
export const SEA = { Octopus, Whale, Jellyfish, Clownfish, Turtle, Crab, Puffer, Starfish };
export const SPACE = { Rocket, Astronaut, Alien, Planet, Robot, Ufo, Moon, Comet };
