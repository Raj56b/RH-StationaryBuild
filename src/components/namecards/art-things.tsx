/** Name card characters: vehicles, school things, food, sport, music, flowers and weather. Same 240 × 300 box as art.tsx. */
import type { ReactNode } from 'react';
import { Cheeks, Eyes, INK, Smile, starPath } from './art';
import { Leopard, Peacock, PeraheraElephant } from './art-animals';

const Dots = ({ at, r, c, o }: { at: number[][]; r: number; c: string; o?: number }) => (
  <g fill={c} opacity={o}>
    {at.map(([x, y, q], i) => (
      <circle key={i} cx={x} cy={y} r={q ?? r} />
    ))}
  </g>
);

/** Eyes, cheeks and a mouth in one go. */
function Face({ x = 120, y, gap = 26, r = 10, mouth = 'smile', c = INK, cheek = '#ff8f9c', kind }: { x?: number; y: number; gap?: number; r?: number; mouth?: 'smile' | 'open'; c?: string; cheek?: string; kind?: 'open' | 'happy' | 'wink' }) {
  return (
    <>
      <Eyes x={x} y={y} gap={gap} r={r} kind={kind} c={c} />
      {mouth === 'smile' ? (
        <Smile x={x} y={y + r * 1.7} w={r * 1.15} s={r * 0.45} c={c} />
      ) : (
        <path d={`M${x - r * 1.4} ${y + r * 1.5}q${r * 1.4} ${r * 2.2} ${r * 2.8} 0z`} fill="#b7354c" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
      )}
      <Cheeks x={x} y={y + r * 1.7} gap={gap + r * 1.7} r={r} c={cheek} o={0.75} />
    </>
  );
}

const Shadow = ({ w = 100, y = 284 }: { w?: number; y?: number }) => <ellipse cx="120" cy={y} rx={w} ry="7" fill="#000" opacity="0.14" />;

const Wheel = ({ x, y, r = 26 }: { x: number; y: number; r?: number }) => (
  <>
    <circle cx={x} cy={y} r={r} fill="#3d3850" />
    <circle cx={x} cy={y} r={r * 0.46} fill="#dfe5f5" />
  </>
);

/* ── On the road ─────────────────────────────────────────── */

const Car = () => (
  <g strokeLinejoin="round">
    <Shadow />
    <path d="M58 170c10-46 28-66 62-66 40 0 58 22 70 66z" fill="#ff8a3d" />
    <path d="M78 166c6-28 16-42 36-44v44zM126 122c24 2 36 16 44 44h-44z" fill="#c8f1ff" />
    <path d="M6 206c0-28 20-42 50-42h134c32 0 46 16 46 46 0 26-8 36-26 36H30C12 246 6 232 6 206z" fill="#ff8a3d" />
    <path d="M8 222h226c-2 18-10 24-24 24H30c-14 0-20-8-22-24z" fill="#e56a1c" />
    <path d="M224 186c10 4 12 12 12 22h-12z" fill="#fff2a8" />
    <Face x={122} y={192} gap={26} r={9} />
    <Wheel x={60} y={250} />
    <Wheel x={182} y={250} />
  </g>
);

const SchoolBus = () => (
  <g strokeLinejoin="round">
    <Shadow w={112} />
    <path d="M2 110c0-18 10-28 28-28h170c24 0 36 18 38 56v92c0 12-6 18-18 18H20c-12 0-18-6-18-18z" fill="#ffc42e" />
    <path d="M18 102h40v42H18zM68 102h40v42H68zM118 102h40v42h-40zM170 102h28c14 0 20 14 22 42h-50z" fill="#c8f1ff" />
    <path d="M2 156h236v10H2zM2 222h236v10H2z" fill="#3d3850" />
    <rect x="200" y="62" width="20" height="18" rx="5" fill="#e8505b" />
    <Face x={112} y={188} gap={28} r={10} />
    <Wheel x={56} y={250} r={28} />
    <Wheel x={184} y={250} r={28} />
  </g>
);

const FireEngine = () => (
  <g strokeLinejoin="round">
    <Shadow w={112} />
    <path d="M10 98l150-26" stroke="#c9d1e6" strokeWidth="8" strokeLinecap="round" />
    <path d="M6 114l150-26M40 92l4 18M72 87l4 18M104 82l4 18M134 76l4 18" stroke="#c9d1e6" strokeWidth="7" strokeLinecap="round" />
    <rect x="2" y="122" width="146" height="122" rx="14" fill="#ee4242" />
    <path d="M152 104h44c22 0 40 30 42 66v60c0 8-6 14-14 14h-72z" fill="#ee4242" />
    <path d="M168 120h26c12 0 20 18 24 46h-50z" fill="#c8f1ff" />
    <rect x="172" y="84" width="28" height="20" rx="8" fill="#4f9bd6" />
    <path d="M2 214h236v13H2z" fill="#fff" />
    <Face x={74} y={160} gap={26} r={10} cheek="#ffc2c2" />
    <Wheel x={54} y={250} r={27} />
    <Wheel x={186} y={250} r={27} />
  </g>
);

/** Seen from the front, so the single front wheel shows. */
function Tuk({ c, dark }: { c: string; dark: string }) {
  return (
    <g strokeLinejoin="round">
      <Shadow w={96} />
      <path d="M34 122L12 110M206 122l22-12" stroke="#3d3850" strokeWidth="7" strokeLinecap="round" />
      <rect x="-2" y="92" width="18" height="30" rx="8" fill="#3d3850" />
      <rect x="224" y="92" width="18" height="30" rx="8" fill="#3d3850" />
      <rect x="28" y="226" width="30" height="58" rx="12" fill="#3d3850" />
      <rect x="182" y="226" width="30" height="58" rx="12" fill="#3d3850" />
      <path d="M22 150h196l6 64c2 24-12 34-32 34H48c-20 0-34-10-32-34z" fill={dark} />
      <path d="M26 64c0-34 24-46 94-46s94 12 94 46v92H26z" fill="#3d3850" />
      <path d="M48 78c0-14 8-20 20-20h104c12 0 20 6 20 20v74H48z" fill="#c8f1ff" />
      <path d="M66 138l34-68M86 138l34-68" stroke="#fff" strokeWidth="9" strokeLinecap="round" opacity="0.75" />
      <path d="M26 46q94-22 188 0" stroke="#ffc42e" strokeWidth="9" fill="none" strokeLinecap="round" />
      <path d="M62 142h116c14 0 18 8 18 22 0 54-30 88-76 88s-76-34-76-88c0-14 4-22 18-22z" fill={c} />
      <rect x="105" y="232" width="30" height="54" rx="13" fill="#3d3850" />
      <path d="M88 254c0-34 64-34 64 0z" fill={dark} />
      <circle cx="30" cy="182" r="13" fill="#fff2a8" />
      <circle cx="210" cy="182" r="13" fill="#fff2a8" />
      <Face y={178} gap={30} r={12} mouth="open" />
    </g>
  );
}
const TukTuk = () => <Tuk c="#37b36b" dark="#23894d" />;
const TukTukRed = () => <Tuk c="#e8463c" dark="#b92c25" />;

const Train = () => (
  <g strokeLinejoin="round">
    <path d="M0 284h240" stroke="#8a7a94" strokeWidth="7" strokeLinecap="round" />
    <g fill="#e9eefb">
      <circle cx="176" cy="50" r="19" />
      <circle cx="148" cy="34" r="23" />
      <circle cx="114" cy="22" r="15" />
    </g>
    <path d="M160 122l-8-42h52l-8 42z" fill="#3d3850" />
    <rect x="96" y="120" width="130" height="92" rx="30" fill="#3f8ae0" />
    <path d="M16 78h104v154H16z" fill="#e8505b" />
    <path d="M6 66h124v18H6z" fill="#b12f3c" />
    <rect x="34" y="102" width="66" height="50" rx="8" fill="#c8f1ff" />
    <rect x="6" y="206" width="222" height="34" rx="10" fill="#3d3850" />
    <path d="M222 206l18 34h-24z" fill="#ffc42e" />
    <path d="M124 124v84" stroke="#ffc42e" strokeWidth="9" />
    <Face x={176} y={156} gap={22} r={10} />
    <Wheel x={56} y={250} r={31} />
    <Wheel x={132} y={258} r={23} />
    <Wheel x={190} y={258} r={23} />
  </g>
);

const Tractor = () => (
  <g strokeLinejoin="round">
    <Shadow w={106} />
    <path d="M192 152V92" stroke="#3d3850" strokeWidth="11" strokeLinecap="round" />
    <path d="M44 88h92l12 70H38z" fill="#c8f1ff" />
    <path d="M30 76h120v18H30z" fill="#2c8a4b" />
    <path d="M40 92h12v66H40zM124 92h11l14 66h-12z" fill="#2c8a4b" />
    <path d="M24 156h190c14 0 20 10 20 28v50H24z" fill="#46b565" />
    <path d="M214 176h20v22h-20z" fill="#fff2a8" />
    <Face x={160} y={186} gap={21} r={9} />
    <circle cx="66" cy="224" r="60" fill="#3d3850" />
    <circle cx="66" cy="224" r="34" fill="#ffc42e" />
    <circle cx="66" cy="224" r="12" fill="#3d3850" />
    <circle cx="198" cy="248" r="36" fill="#3d3850" />
    <circle cx="198" cy="248" r="18" fill="#ffc42e" />
  </g>
);

/* ── Up in the air ───────────────────────────────────────── */

const Plane = () => (
  <g strokeLinejoin="round" transform="rotate(-10 120 160)">
    <path d="M184 144l20-66h26l8 74z" fill="#e8505b" />
    <path d="M110 138L84 78h30l54 60z" fill="#b9c8e8" />
    <path d="M2 176c0-30 34-48 78-48h104c32 0 52 4 56 18 2 12-18 22-40 34-28 16-62 34-112 34-52 0-86-12-86-38z" fill="#fff" />
    <path d="M4 186c30 14 110 18 196-6-28 16-62 34-112 34-50 0-80-10-84-28z" fill="#4f7be0" />
    <path d="M112 186l-20 72h30l64-82z" fill="#e8505b" />
    <Dots at={[[128, 152], [152, 150], [176, 148]]} r={9} c="#8ed3f5" />
    <Face x={54} y={160} gap={20} r={9.5} />
  </g>
);

const Helicopter = () => (
  <g strokeLinejoin="round" strokeLinecap="round">
    <path d="M14 70h186" stroke="#3d3850" strokeWidth="11" />
    <path d="M108 70v26" stroke="#3d3850" strokeWidth="11" />
    <path d="M166 148l66-18v-28l14 4v66l-74 18z" fill="#f0a11f" />
    <circle cx="234" cy="112" r="19" fill="none" stroke="#3d3850" strokeWidth="7" />
    <path d="M12 168c0-46 36-76 90-76 54 0 88 28 88 72 0 42-32 66-86 66-60 0-92-20-92-62z" fill="#ffc42e" />
    <path d="M14 162c4-38 32-58 70-60v58z" fill="#c8f1ff" />
    <path d="M62 230v24M144 228v26M30 256h146c12 0 16-6 18-14" stroke="#3d3850" strokeWidth="9" fill="none" />
    <Face x={128} y={156} gap={24} r={10} />
  </g>
);

const HotAir = () => (
  <g strokeLinejoin="round">
    <path d="M82 190l14 50M158 190l-14 50M120 196v44" stroke="#8a5a34" strokeWidth="5" />
    <clipPath id="nc-balloon">
      <path d="M14 104C14 44 58 4 120 4s106 40 106 100c0 48-40 76-62 96H76c-22-20-62-48-62-96z" />
    </clipPath>
    <g clipPath="url(#nc-balloon)">
      <rect width="240" height="210" fill="#ff7a6b" />
      <path d="M78 0c-18 60-14 140 8 204H38C4 150 0 60 30 0zM162 0c18 60 14 140-8 204h48C236 150 240 60 210 0z" fill="#ffd14f" />
      <path d="M0 150h240v22H0z" fill="#fff" opacity="0.85" />
    </g>
    <Face y={92} gap={26} r={12} mouth="open" />
    <path d="M88 238h64l-6 42a10 10 0 01-10 8h-32a10 10 0 01-10-8z" fill="#b5804d" />
    <path d="M84 236h72" stroke="#8a5a34" strokeWidth="10" strokeLinecap="round" />
    <path d="M96 260h48" stroke="#8a5a34" strokeWidth="4" />
  </g>
);

const Kite = () => (
  <g strokeLinejoin="round" strokeLinecap="round">
    <path d="M120 222c-30 20 26 30 2 48-18 12-40 2-58 14" stroke="#8f6be8" strokeWidth="6" fill="none" />
    <path d="M112 236l-20-6 4 18zM112 236l20 8-16 10zM96 276l-14-14-2 20zM96 276l10 12-18 2z" fill="#ffd14f" stroke="#ffd14f" strokeWidth="4" />
    <path d="M120 4l86 96H34z" fill="#46c3c9" />
    <path d="M34 100h172l-86 124z" fill="#ff7aa0" />
    <path d="M120 4l86 96h-86z" fill="#ffd14f" />
    <path d="M34 100h86v124z" fill="#8f6be8" />
    <path d="M120 4v220M34 100h172" stroke="#fff" strokeWidth="5" />
    <circle cx="120" cy="104" r="43" fill="#fff" />
    <Face y={98} gap={17} r={8.5} />
  </g>
);

const Airship = () => (
  <g strokeLinejoin="round">
    <path d="M196 128l44-42v30l-12 22 12 22v30l-44-42z" fill="#e8505b" />
    <path d="M88 196h66l-8 34a10 10 0 01-10 8h-30a10 10 0 01-10-8z" fill="#b5804d" />
    <path d="M100 206h14v14h-14zM126 206h14v14h-14z" fill="#c8f1ff" />
    <path d="M2 138c0-42 46-72 108-72 60 0 104 32 118 72-14 40-58 72-118 72C48 210 2 180 2 138z" fill="#62c7a8" />
    <path d="M10 110C40 92 190 92 216 112M10 166c30 18 180 18 206-2" stroke="#fff" strokeWidth="8" fill="none" />
    <Face x={102} y={132} gap={30} r={12} />
  </g>
);

const Parachute = () => (
  <g strokeLinejoin="round">
    <path d="M14 122l80 92M226 122l-80 92M86 130l20 84M154 130l-20 84" stroke="#8a7a94" strokeWidth="4" />
    <path d="M8 126C8 58 56 14 120 14s112 44 112 112c-12-14-30-14-38 0-10-16-30-16-38 0-8-16-28-16-36 0-8-16-28-16-36 0-8-16-28-16-38 0-8-14-26-14-38 0z" fill="#ff9a45" />
    <path d="M84 126c-8-16-28-16-38 0 2-50 26-90 74-112-26 30-36 68-36 112zM156 126c8-16 28-16 38 0-2-50-26-90-74-112 26 30 36 68 36 112z" fill="#fff0c9" />
    <rect x="72" y="204" width="96" height="80" rx="12" fill="#5f9df0" />
    <path d="M72 204h96v18H72z" fill="#3f78cc" />
    <path d="M120 204c-20-20-36-12-32 0M120 204c20-20 36-12 32 0" stroke="#e8505b" strokeWidth="8" fill="none" strokeLinecap="round" />
    <Face y={246} gap={20} r={9} />
  </g>
);

/* ── Sea voyage ──────────────────────────────────────────── */

const Sailboat = () => (
  <g strokeLinejoin="round">
    <path d="M124 16v190" stroke="#8a5a34" strokeWidth="9" strokeLinecap="round" />
    <path d="M134 26c46 46 70 104 76 164h-76z" fill="#fff" />
    <path d="M134 110h52c8 18 14 36 18 54h-70z" fill="#ff7a6b" />
    <path d="M114 52C80 92 50 142 34 190h80z" fill="#ffd14f" />
    <path d="M124 14l34 12-34 12z" fill="#e8505b" />
    <path d="M8 206h224c-10 46-32 70-58 70H66c-26 0-48-24-58-70z" fill="#b5653a" />
    <path d="M8 206h224l-4 15H12z" fill="#8a4522" />
    <Face y={236} gap={24} r={9.5} />
  </g>
);

const Ship = () => (
  <g strokeLinejoin="round">
    <path d="M78 64h30v56H78zM138 78h28v42h-28z" fill="#e8505b" />
    <path d="M78 78h30v14H78zM138 90h28v12h-28z" fill="#fff" />
    <g fill="#dfe6f5">
      <circle cx="104" cy="44" r="13" />
      <circle cx="126" cy="30" r="17" />
    </g>
    <path d="M50 118h142v40H50z" fill="#fff" />
    <path d="M30 154h184v42H30z" fill="#e6edf9" />
    <Dots at={[[76, 138], [108, 138], [140, 138], [170, 138]]} r={9} c="#5fb6ea" />
    <path d="M2 190h236c-6 52-26 86-54 86H54C28 276 10 244 2 190z" fill="#2f5cb0" />
    <path d="M2 190h236l-3 15H5z" fill="#ffd14f" />
    <Face y={230} gap={28} r={11} c="#fff" cheek="#ff9fb4" />
  </g>
);

const Submarine = () => (
  <g strokeLinejoin="round">
    <path d="M132 92V44h36" stroke="#e0a11f" strokeWidth="15" strokeLinecap="round" fill="none" />
    <path d="M88 128l10-42h64l10 42z" fill="#ffd14f" />
    <path d="M214 140l26-30v112l-26-30z" fill="#e0a11f" />
    <path d="M2 182c0-40 40-64 112-64s112 22 112 64-40 66-112 66S2 222 2 182z" fill="#ffd14f" />
    <path d="M8 206c26 18 64 20 106 20s82-4 106-20c-14 28-50 42-106 42S22 234 8 206z" fill="#f0b024" />
    {[128, 180].map((x) => (
      <g key={x}>
        <circle cx={x} cy="172" r="22" fill="#e0a11f" />
        <circle cx={x} cy="172" r="14" fill="#8ee3f5" />
      </g>
    ))}
    <Face x={56} y={176} gap={21} r={10} />
    <g fill="none" stroke="#bfe9ff" strokeWidth="5">
      <circle cx="26" cy="92" r="11" />
      <circle cx="48" cy="62" r="7" />
      <circle cx="18" cy="52" r="6" />
    </g>
  </g>
);

/** Red for the sea voyage, plain white for Galle. */
function Tower({ bands, base }: { bands?: string; base: ReactNode }) {
  return (
    <g strokeLinejoin="round">
      <path d="M152 62l88-30v62zM88 62L0 32v62z" fill="#fff2a8" opacity="0.8" />
      <path d="M82 104h76l18 162H64z" fill="#fff" />
      {bands && <path d="M79 130h82l4 34H75zM71 200h98l4 34H67z" fill={bands} />}
      <path d="M88 44h64v46H88z" fill="#ffe27a" />
      <path d="M104 44v46M136 44v46" stroke="#8a7a94" strokeWidth="5" />
      <path d="M74 90h92v16H74z" fill="#3d3850" />
      <path d="M80 46c6-28 26-38 40-38s34 10 40 38z" fill={bands ?? '#4c8a5f'} />
      <circle cx="120" cy="6" r="7" fill="#3d3850" />
      {base}
      <Face y={178} gap={20} r={9.5} />
    </g>
  );
}

const Lighthouse = () => (
  <Tower
    bands="#e8505b"
    base={
      <>
        <path d="M22 284c0-28 24-38 44-30 14-14 94-14 108 0 20-8 44 2 44 30z" fill="#8f87a8" />
      </>
    }
  />
);

const Palm = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} strokeLinejoin="round">
    <path d="M0 0c-8 50-6 96 4 150" stroke="#a5713f" strokeWidth="15" strokeLinecap="round" fill="none" />
    <g fill="#3fa35a">
      <path d="M0 0c-22-30-56-34-82-8 24-2 36 2 46 12-20 4-34 18-38 42 22-16 46-24 74-46z" />
      <path d="M0 0c22-30 56-34 82-8-24-2-36 2-46 12 20 4 34 18 38 42-22-16-46-24-74-46z" />
      <path d="M0 2c-16-24-12-48 8-66 0 18 2 24 10 36-2 12-8 22-18 30z" />
    </g>
    <Dots at={[[-10, 10], [10, 12]]} r={10} c="#7a4a22" />
  </g>
);

/** Galle lighthouse: white tower between palms. */
const GalleLighthouse = () => (
  <Tower
    base={
      <>
        <Palm x={34} y={176} s={0.68} />
        <Palm x={208} y={186} s={0.62} />
        <path d="M0 284c10-24 60-32 120-32s110 8 120 32z" fill="#c9a56c" />
        <path d="M20 284v-14h22v8h22v-8h22v8h22v-8h24v8h22v-8h22v8h22v-8h22v14z" fill="#a5835a" />
      </>
    }
  />
);

const Treasure = () => (
  <g strokeLinejoin="round">
    <path d="M18 150C18 104 60 76 120 76s102 28 102 74z" fill="#a5652a" />
    <path d="M28 150h184v34H28z" fill="#3d2413" />
    <Dots at={[[62, 146, 17], [98, 136, 19], [136, 142, 19], [172, 144, 17], [80, 158, 15], [118, 156, 17], [154, 158, 15]]} r={17} c="#ffc42e" />
    <Dots at={[[98, 136, 10], [136, 142, 10], [62, 146, 8], [172, 144, 8]]} r={9} c="#ffe27a" />
    <path d="M118 130l14-14 16 14-15 20z" fill="#f2557a" />
    <path d="M16 170h208v98a14 14 0 01-14 14H30a14 14 0 01-14-14z" fill="#c98042" />
    <path d="M16 170h208v15H16zM36 170h17v112H36zM187 170h17v112h-17z" fill="#ffc42e" />
    <path d="M52 110c4-12 10-20 18-28M188 110c-4-12-10-20-18-28" stroke="#ffc42e" strokeWidth="13" fill="none" />
    <Face y={222} gap={28} r={11} mouth="open" />
  </g>
);

const Bottle = () => (
  <g strokeLinejoin="round">
    <g transform="rotate(16 120 150)">
      <path d="M100 26h40v26h-40z" fill="#b5804d" />
      <path d="M98 50h44v42c0 14 40 24 40 66v92a20 20 0 01-20 20H78a20 20 0 01-20-20v-92c0-42 40-52 40-66z" fill="#a5e6d8" opacity="0.92" />
      <path d="M92 48h56v16H92z" fill="#62c7b0" />
      <rect x="76" y="142" width="88" height="104" rx="10" fill="#fff0cf" />
      <path d="M90 226h60M90 212h40" stroke="#d9b880" strokeWidth="5" strokeLinecap="round" />
      <Face y={172} gap={20} r={9} />
      <path d="M74 136c2-12 10-20 20-26" stroke="#fff" strokeWidth="8" strokeLinecap="round" fill="none" />
    </g>
  </g>
);

/* ── School bag pals ─────────────────────────────────────── */

const Backpack = () => (
  <g strokeLinejoin="round">
    <path d="M92 44c0-36 56-36 56 0" stroke="#27408a" strokeWidth="13" fill="none" />
    <path d="M40 172c-28 6-32 40-28 78 20 6 36 0 42-12zM200 172c28 6 32 40 28 78-20 6-36 0-42-12z" fill="#ffb62e" />
    <path d="M36 132c0-56 28-94 84-94s84 38 84 94v112c0 28-14 42-42 42H78c-28 0-42-14-42-42z" fill="#3f78e0" />
    <path d="M44 100c8-36 34-58 76-58s68 22 76 58c-40 20-112 20-152 0z" fill="#5f97f5" />
    <rect x="62" y="186" width="116" height="80" rx="18" fill="#ffb62e" />
    <path d="M66 210h108" stroke="#d98a12" strokeWidth="6" />
    <rect x="112" y="206" width="16" height="26" rx="6" fill="#fff" />
    <Face y={138} gap={30} r={12} mouth="open" />
  </g>
);

const Pencil = () => (
  <g strokeLinejoin="round" transform="rotate(18 120 150)">
    <path d="M84 30c0-34 72-34 72 0v22H84z" fill="#ff86a8" />
    <path d="M82 48h76v26H82z" fill="#c9d1e6" />
    <path d="M82 57h76M82 66h76" stroke="#9aa5c4" strokeWidth="4" />
    <path d="M84 74h72v142H84z" fill="#ffc42e" />
    <path d="M84 74h22v142H84z" fill="#ffd970" />
    <path d="M134 74h22v142h-22z" fill="#f0a11f" />
    <path d="M84 216l12-8 12 8 12-8 12 8 12-8 12 8-36 72z" fill="#ffe3bd" />
    <path d="M107 262h26l-13 28z" fill="#3d3850" />
    <Face y={130} gap={20} r={10} mouth="open" />
  </g>
);

const Notebook = () => (
  <g strokeLinejoin="round" transform="rotate(-5 120 150)">
    <rect x="54" y="32" width="162" height="244" rx="16" fill="#d8e0f2" />
    <rect x="44" y="24" width="162" height="244" rx="16" fill="#ff7a6b" />
    <path d="M70 24v244" stroke="#e0574a" strokeWidth="6" />
    <g stroke="#8a7a94" strokeWidth="8" strokeLinecap="round">
      {[52, 88, 124, 160, 196, 232].map((y) => (
        <path key={y} d={`M30 ${y}h30`} />
      ))}
    </g>
    <rect x="92" y="52" width="92" height="44" rx="9" fill="#fff" />
    <path d="M104 68h66M104 82h42" stroke="#ffb3a8" strokeWidth="6" strokeLinecap="round" />
    <Face x={138} y={146} gap={30} r={12} />
  </g>
);

const Eraser = () => (
  <g strokeLinejoin="round" transform="rotate(-12 120 170)">
    <path d="M62 84h116a24 24 0 0124 24v36H38v-36a24 24 0 0124-24z" fill="#ff9fb8" />
    <path d="M62 92h70" stroke="#ffd3de" strokeWidth="11" strokeLinecap="round" />
    <path d="M30 140h180v104a22 22 0 01-22 22H52a22 22 0 01-22-22z" fill="#46b9d6" />
    <path d="M30 140h180v16H30zM30 238h180v12H30z" fill="#fff" />
    <Face y={186} gap={32} r={12} />
  </g>
);

const Globe = () => (
  <g strokeLinejoin="round">
    <path d="M120 240v32M74 282h92" stroke="#e0932a" strokeWidth="17" strokeLinecap="round" />
    <path d="M172 24c64 48 60 190-52 214-30 6-60-2-82-20" stroke="#f0ae3d" strokeWidth="13" fill="none" strokeLinecap="round" />
    <clipPath id="nc-globe">
      <circle cx="114" cy="126" r="90" />
    </clipPath>
    <g clipPath="url(#nc-globe)">
      <circle cx="114" cy="126" r="90" fill="#5fb6ea" />
      <path d="M24 74c30 12 40-14 66-8 22 6 10 32-12 36-18 4-22 22-40 20-16-2-20-30-14-48zM130 30c20 14 56 8 72 40 10 24-22 18-34 12-18-8-48-18-38-52zM52 186c22-12 52 0 48 24-6 20-40 8-58 0zM156 176c10-18 40-20 48-4-4 24-34 40-46 32-8-6-8-18-2-28z" fill="#6fcf7a" />
    </g>
    <Face x={114} y={120} gap={32} r={13} />
  </g>
);

const AlarmClock = () => (
  <g strokeLinejoin="round">
    <path d="M72 254l-22 30M168 254l22 30" stroke="#3d3850" strokeWidth="13" strokeLinecap="round" />
    <path d="M22 84C18 46 50 20 88 34zM218 84c4-38-28-64-66-50z" fill="#ffc42e" />
    <path d="M120 44V22M104 20h32" stroke="#3d3850" strokeWidth="9" strokeLinecap="round" />
    <circle cx="120" cy="158" r="106" fill="#8f6be8" />
    <circle cx="120" cy="158" r="82" fill="#fff" />
    <path d="M120 88v12M120 216v12M50 158h12M178 158h12" stroke="#b79cf7" strokeWidth="8" strokeLinecap="round" />
    <path d="M120 128V106M120 128l22-10" stroke="#e8505b" strokeWidth="8" strokeLinecap="round" />
    <Face y={158} gap={34} r={12} />
  </g>
);

/* ── Little lab ──────────────────────────────────────────── */

const Flask = () => (
  <g strokeLinejoin="round">
    <path d="M94 22h52v82l62 130c14 30-2 52-30 52H62c-28 0-44-22-30-52l62-130z" fill="#e3f5fb" stroke="#9fc6d8" strokeWidth="6" />
    <path d="M66 180h108l26 58c8 22-4 38-24 38H64c-20 0-32-16-24-38z" fill="#5cc98a" />
    <path d="M84 18h72" stroke="#9fc6d8" strokeWidth="15" strokeLinecap="round" />
    <Dots at={[[84, 252, 9], [160, 256, 11], [134, 154, 8], [110, 136, 6], [122, 110, 5]]} r={7} c="#b9f2d0" />
    <Face y={212} gap={28} r={12} mouth="open" />
  </g>
);

const Magnet = () => (
  <g strokeLinejoin="round">
    <path d="M22 60L4 40M120 40V14M218 60l18-20" stroke="#ffc42e" strokeWidth="9" strokeLinecap="round" />
    <path d="M20 88h60v86c0 52 80 52 80 0V88h60v88c0 66-42 108-100 108S20 242 20 176z" fill="#ee4b55" />
    <path d="M20 80h60v42H20zM160 80h60v42h-60z" fill="#dfe5f5" />
    <Eyes y={160} gap={70} r={11} />
    <path d="M92 250q28 22 56 0" fill="none" stroke={INK} strokeWidth="6" strokeLinecap="round" />
    <Cheeks y={196} gap={68} r={11} c="#ffc2c2" o={0.8} />
  </g>
);

const Microscope = () => (
  <g strokeLinejoin="round">
    <path d="M34 270h172" stroke="#3a4370" strokeWidth="25" strokeLinecap="round" />
    <path d="M146 86c60 14 76 94 18 152h-40" stroke="#5f7cf0" strokeWidth="29" fill="none" strokeLinecap="round" />
    <path d="M50 214h92" stroke="#3a4370" strokeWidth="15" strokeLinecap="round" />
    <g transform="rotate(-22 110 110)">
      <rect x="88" y="4" width="44" height="30" rx="8" fill="#3a4370" />
      <rect x="72" y="30" width="76" height="116" rx="22" fill="#8fa5fb" />
      <rect x="92" y="144" width="36" height="34" rx="8" fill="#3a4370" />
      <Face x={110} y={78} gap={18} r={9.5} />
    </g>
    <circle cx="172" cy="212" r="15" fill="#ffc42e" />
  </g>
);

const Bulb = () => (
  <g strokeLinejoin="round">
    <path d="M120 10v-16M34 44L20 32M206 44l14-12M14 124H-4M226 124h18" stroke="#ffc42e" strokeWidth="10" strokeLinecap="round" />
    <path d="M34 116C34 64 70 28 120 28s86 36 86 88c0 44-32 60-38 98H72c-6-38-38-54-38-98z" fill="#ffe27a" />
    <path d="M62 94c8-20 22-30 40-34" stroke="#fff" strokeWidth="11" strokeLinecap="round" fill="none" />
    <path d="M78 214h84v42c0 18-18 30-42 30s-42-12-42-30z" fill="#9aa5c4" />
    <path d="M74 226h92M76 246h88" stroke="#dfe5f5" strokeWidth="9" strokeLinecap="round" />
    <Face y={130} gap={30} r={13} mouth="open" />
  </g>
);

const Telescope = () => (
  <g strokeLinejoin="round">
    <path d="M120 186l-50 98M120 186l50 98M120 186v92" stroke="#8a5a34" strokeWidth="13" strokeLinecap="round" />
    <g transform="rotate(-24 120 140)">
      <rect x="-6" y="112" width="54" height="50" rx="10" fill="#3a4370" />
      <rect x="40" y="100" width="90" height="74" rx="10" fill="#ff9a45" />
      <rect x="124" y="90" width="100" height="94" rx="14" fill="#ffb66e" />
      <rect x="212" y="82" width="24" height="110" rx="10" fill="#3a4370" />
      <Face x={170} y={130} gap={20} r={10} />
    </g>
    <circle cx="120" cy="188" r="19" fill="#3a4370" />
    <path d={starPath(40, 48, 15, 0.5) + starPath(206, 250, 11, 0.5)} fill="#ffd14f" stroke="#ffd14f" strokeWidth="5" />
  </g>
);

const Atom = () => (
  <g>
    <g fill="none" stroke="#46c3c9" strokeWidth="9">
      <ellipse cx="120" cy="156" rx="112" ry="42" />
      <ellipse cx="120" cy="156" rx="112" ry="42" transform="rotate(60 120 156)" />
      <ellipse cx="120" cy="156" rx="112" ry="42" transform="rotate(120 120 156)" />
    </g>
    <Dots at={[[10, 148], [178, 62], [180, 250]]} r={15} c="#ffc42e" />
    <circle cx="120" cy="156" r="52" fill="#ff7aa0" />
    <Face y={150} gap={20} r={10} />
  </g>
);

/* ── Happy fruit ─────────────────────────────────────────── */

const Pineapple = () => (
  <g strokeLinejoin="round">
    <path d="M120 104C70 96 44 66 40 40c26 0 40 8 50 20-6-24 4-44 30-62 26 18 36 38 30 62 10-12 24-20 50-20-4 26-30 56-80 64z" fill="#3fa35a" />
    <path d="M120 104c-16-30-16-60 0-86 16 26 16 56 0 86z" fill="#6fcf7a" />
    <clipPath id="nc-pine">
      <path d="M38 188c0-54 34-92 82-92s82 38 82 92c0 60-34 98-82 98s-82-38-82-98z" />
    </clipPath>
    <g clipPath="url(#nc-pine)">
      <rect y="90" width="240" height="200" fill="#ffc42e" />
      <path d="M-20 160L120 300M0 110l180 180M50 90l190 190M110 90l140 140M260 160L120 300M240 110L60 290M190 90L0 280M130 90L-10 230" stroke="#f0a11f" strokeWidth="6" />
    </g>
    <Face y={186} gap={30} r={13} mouth="open" />
  </g>
);

const Watermelon = () => (
  <g strokeLinejoin="round">
    <path d="M2 108h236c0 94-50 150-118 150S2 202 2 108z" fill="#3fa35a" />
    <path d="M16 108h208c0 84-44 134-104 134S16 192 16 108z" fill="#e6f7cf" />
    <path d="M30 108h180c0 74-38 118-90 118S30 182 30 108z" fill="#ff6b78" />
    <g fill="#3d3850">
      {[[84, 190], [156, 190], [120, 208], [56, 168], [184, 168]].map(([x, y], i) => (
        <path key={i} d={`M${x} ${y - 8}q8 10 0 16q-8-6 0-16z`} />
      ))}
    </g>
    <Face y={142} gap={28} r={12} mouth="open" cheek="#ffb3ba" />
    <path d="M78 258v26M162 258v26" stroke="#2c7a42" strokeWidth="10" strokeLinecap="round" />
  </g>
);

const Strawberry = () => (
  <g strokeLinejoin="round">
    <path d="M18 120c0-40 40-58 102-58s102 18 102 58c0 70-60 166-102 166S18 190 18 120z" fill="#f2485c" />
    <g fill="#ffe0a0">
      {[[60, 120], [180, 120], [48, 154], [192, 154], [86, 208], [154, 208], [120, 222], [106, 250], [134, 250]].map(([x, y], i) => (
        <ellipse key={i} cx={x} cy={y} rx="4.5" ry="7" />
      ))}
    </g>
    <path d="M120 62V28" stroke="#3fa35a" strokeWidth="11" strokeLinecap="round" />
    <path d="M120 54c-28-18-60-14-84 8 18 4 28 10 34 24 14-4 24-2 34 8 6-4 10-6 16-6s10 2 16 6c10-10 20-12 34-8 6-14 16-20 34-24-24-22-56-26-84-8z" fill="#4fb565" />
    <Face y={150} gap={30} r={13} cheek="#ffb3ba" />
  </g>
);

const Banana = () => (
  <g strokeLinejoin="round">
    <path d="M152 12l26-6 6 34-22 8z" fill="#8a5a34" />
    <path d="M160 36c34 20 58 68 50 124-10 76-76 126-150 122-22-1-34-14-24-26 62-16 90-110 98-212z" fill="#ffd842" />
    <path d="M162 37c34 20 56 68 48 123-10 76-76 126-150 122 70-10 116-56 124-126 5-42-4-84-22-119z" fill="#f5bd1f" opacity="0.6" />
    <path d="M38 254c-12 12-4 26 14 28l6-32z" fill="#8a5a34" />
    <Face x={152} y={150} gap={20} r={11} />
  </g>
);

const Apple = () => (
  <g strokeLinejoin="round">
    <path d="M120 84c-4-26 2-48 20-66" stroke="#7a4a22" strokeWidth="11" strokeLinecap="round" fill="none" />
    <path d="M130 62c10-30 44-42 78-34-6 32-42 48-78 34z" fill="#4fb565" />
    <path d="M120 88c-20-18-104-22-104 72 0 70 46 126 76 126 12 0 18-6 28-6s16 6 28 6c30 0 76-56 76-126 0-94-84-90-104-72z" fill="#ea3f4f" />
    <path d="M44 138c4-18 14-28 28-32" stroke="#ff9aa4" strokeWidth="11" strokeLinecap="round" fill="none" />
    <Face y={172} gap={34} r={14} mouth="open" cheek="#ffb3ba" />
  </g>
);

const Orange = () => (
  <g strokeLinejoin="round">
    <circle cx="120" cy="174" r="106" fill="#ffa02e" />
    <path d="M40 148c8-26 26-42 50-50" stroke="#ffd08a" strokeWidth="11" strokeLinecap="round" fill="none" />
    <Dots at={[[60, 214], [84, 244], [178, 230], [196, 198], [130, 258], [174, 112]]} r={3.6} c="#e07a12" />
    <path d="M120 74c-26-38-64-40-90-22 22 28 58 36 90 22zM120 74c14-36 46-50 76-42-8 32-42 50-76 42z" fill="#4fb565" />
    <path d="M120 80V56" stroke="#7a4a22" strokeWidth="10" strokeLinecap="round" />
    <Face y={168} gap={34} r={14} />
  </g>
);

/* ── Sweet treats ────────────────────────────────────────── */

const IceCream = () => (
  <g strokeLinejoin="round">
    <path d="M58 154h124l-62 134z" fill="#e8ab62" />
    <path d="M76 190l62-36M92 224l76-46M108 258l54-34M164 190l-62-36M148 224l-76-46M132 258l-54-34" stroke="#c98440" strokeWidth="5" />
    <circle cx="82" cy="96" r="47" fill="#8ee0c8" />
    <circle cx="158" cy="96" r="47" fill="#ffd98a" />
    <circle cx="120" cy="62" r="50" fill="#ff9fbe" />
    <path d="M38 138c12 22 30 22 40 8 12 20 34 20 42 2 8 18 30 18 42-2 10 14 28 14 40-8-10-24-40-30-82-30s-72 6-82 30z" fill="#ff86a8" />
    <circle cx="120" cy="8" r="15" fill="#ee4242" />
    <path d="M122-4c4-10 12-14 22-14" stroke="#3fa35a" strokeWidth="5" fill="none" strokeLinecap="round" />
    <Face y={76} gap={24} r={11} />
  </g>
);

const Cupcake = () => (
  <g strokeLinejoin="round">
    <path d="M36 172h168l-22 104a12 12 0 01-12 10H70a12 12 0 01-12-10z" fill="#5fb6ea" />
    <path d="M70 176l10 108M104 176l4 110M136 176l-4 110M170 176l-10 108" stroke="#a5dbf7" strokeWidth="8" />
    <path d="M20 168c-8-30 14-48 34-46-6-34 24-52 42-46 2-30 30-44 54-30 22 14 22 34 12 44 26-2 38 18 32 34 26 0 36 24 26 44-60 18-140 18-200 0z" fill="#ffb0cb" />
    <path d="M56 124c40 14 90 12 138-2M96 78c22 10 46 10 66 2" stroke="#ff86ac" strokeWidth="7" fill="none" strokeLinecap="round" />
    <circle cx="126" cy="26" r="20" fill="#ee4242" />
    <g strokeWidth="7" strokeLinecap="round">
      <path d="M52 148l10 5M184 144l10-5" stroke="#ffd14f" />
      <path d="M88 110l-4-9M172 112l4-9" stroke="#8f6be8" />
    </g>
    <Face y={216} gap={28} r={12} mouth="open" />
  </g>
);

const Donut = () => (
  <g strokeLinejoin="round">
    <circle cx="120" cy="166" r="114" fill="#e0a564" />
    <path d="M120 58c60 0 104 44 106 100 0 16-14 18-22 30-10 18-6 32-26 38-18 6-24-6-42 0-20 6-28 22-50 10-16-10-12-28-28-40-16-10-42-8-44-34C12 104 58 58 120 58z" fill="#b184f0" />
    <circle cx="120" cy="166" r="30" fill="#e0a564" />
    <circle cx="120" cy="166" r="22" fill="#fff" opacity="0.95" />
    <g strokeWidth="8" strokeLinecap="round">
      <path d="M62 98l10 8M176 86l-8 10M50 150l12-2M100 78l12 2" stroke="#ffd14f" />
      <path d="M188 134l10 8M84 226l10-6M140 84l10 6" stroke="#fff" />
      <path d="M194 178l-8 8M36 178l12 4M156 222l10-6" stroke="#5fe0cf" />
    </g>
    <Eyes y={122} gap={36} r={12} />
    <Cheeks y={146} gap={56} />
    <path d="M100 208q20 18 40 0" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" />
  </g>
);

const Lollipop = () => (
  <g strokeLinecap="round">
    <path d="M120 180v106" stroke="#fff" strokeWidth="17" />
    <path d="M120 180v106" stroke="#d8dfee" strokeWidth="5" />
    <circle cx="120" cy="104" r="100" fill="#ff7a8f" />
    {Array.from({ length: 6 }, (_, i) => (
      <path key={i} transform={`rotate(${i * 60} 120 104)`} d="M120 104c10-44 38-70 78-66 12 16 20 32 22 52-30-14-64-10-100 14z" fill="#ffe3e8" />
    ))}
    <circle cx="120" cy="104" r="54" fill="#ff7a8f" />
    <Face y={98} gap={23} r={11} cheek="#ffd0d6" />
    <path d="M120 214c-24-18-46-14-50 2 4 18 28 18 50-2zM120 214c24-18 46-14 50 2-4 18-28 18-50-2z" fill="#46c3c9" />
  </g>
);

const Cookie = () => (
  <g>
    <path d="M120 58c24 0 38 4 54 14-4 18 8 28 22 26 2 16 12 22 24 20 4 14 8 28 8 48 0 64-48 118-108 118S12 232 12 166 60 58 120 58z" fill="#dfa35c" />
    <Dots at={[[66, 112, 13], [118, 88, 11], [34, 154, 10], [206, 166, 11], [84, 250, 12], [148, 254, 10], [196, 222, 9], [158, 102, 8], [36, 216, 9]]} r={11} c="#6b3a1c" />
    <Dots at={[[206, 70, 9], [222, 92, 6], [190, 52, 5]]} r={6} c="#dfa35c" />
    <Face y={164} gap={34} r={14} mouth="open" cheek="#f2704d" />
  </g>
);

const Popsicle = () => (
  <g strokeLinejoin="round">
    <path d="M120 226v52" stroke="#e8c08a" strokeWidth="29" strokeLinecap="round" />
    <path d="M40 96c0-52 34-84 80-84s80 32 80 84v124a18 18 0 01-18 18H58a18 18 0 01-18-18z" fill="#5fd0e8" />
    <path d="M40 96c0-52 34-84 80-84s80 32 80 84v12c-14 20-30 20-40 4-10 22-32 22-42 2-10 18-30 18-40-2-8 14-24 12-38-4z" fill="#ff8a6b" />
    <path d="M62 84c2-22 12-34 28-42" stroke="#ffc9b8" strokeWidth="11" strokeLinecap="round" fill="none" />
    <Face y={162} gap={30} r={13} />
  </g>
);

/* ── Sports day ──────────────────────────────────────────── */

const Football = () => (
  <g strokeLinejoin="round">
    <clipPath id="nc-ball">
      <circle cx="120" cy="164" r="110" />
    </clipPath>
    <circle cx="120" cy="164" r="110" fill="#fff" />
    <g clipPath="url(#nc-ball)">
      <path d="M86 46l34 24 34-24V20H86zM4 126l36 24-8 42-44 8zM236 126l-36 24 8 42 44 8zM66 292l18-40h72l18 40z" fill="#3d3850" />
      <path d="M120 70v32M40 150l28-10M200 150l-28-10M84 252l-12-32M156 252l12-32" stroke="#3d3850" strokeWidth="6" />
    </g>
    <circle cx="120" cy="164" r="110" fill="none" stroke="#3d3850" strokeWidth="6" />
    <Face y={164} gap={34} r={14} mouth="open" />
  </g>
);

const Basketball = () => (
  <g>
    <circle cx="120" cy="164" r="110" fill="#ff8f3a" />
    <path d="M120 54v36M120 242v32M10 164h36M194 164h36M46 84c36 40 36 120 0 160M194 84c-36 40-36 120 0 160" stroke="#8a3f14" strokeWidth="7" fill="none" />
    <Face y={152} gap={32} r={14} mouth="open" cheek="#ff5f4d" />
  </g>
);

const Cricket = () => (
  <g strokeLinejoin="round">
    <g transform="rotate(24 120 150)">
      <path d="M104-6h32v72h-32z" fill="#e8505b" />
      <path d="M104 8h32M104 24h32M104 40h32" stroke="#ff9aa4" strokeWidth="5" />
      <path d="M78 84c0-20 16-26 42-26s42 6 42 26v172c0 24-18 30-42 30s-42-6-42-30z" fill="#f0cd94" />
      <path d="M78 214h84v15H78z" fill="#4f9bd6" />
      <Face y={140} gap={21} r={11} />
    </g>
    <circle cx="200" cy="252" r="33" fill="#d62f3f" />
    <path d="M184 226c14 14 14 38 2 56M194 220c16 18 16 44 4 64" stroke="#fff" strokeWidth="3.6" strokeDasharray="6 4" fill="none" />
  </g>
);

const Trophy = () => (
  <g strokeLinejoin="round">
    <path d="M54 62C10 52 4 130 70 142M186 62c44-10 50 68-16 80" stroke="#f0a11f" strokeWidth="15" fill="none" />
    <path d="M108 176h24v50h-24z" fill="#f0a11f" />
    <path d="M48 32h144v62c0 60-28 96-72 96s-72-36-72-96z" fill="#ffc42e" />
    <path d="M42 30h156" stroke="#ffe27a" strokeWidth="17" strokeLinecap="round" />
    <path d="M78 220h84v22H78z" fill="#f0a11f" />
    <rect x="60" y="238" width="120" height="48" rx="10" fill="#8a4522" />
    <path d={starPath(120, 262, 14, 0.5)} fill="#ffe27a" />
    <Face y={96} gap={30} r={13} mouth="open" cheek="#ff8a4d" />
  </g>
);

const Medal = () => (
  <g strokeLinejoin="round">
    <path d="M52 4h54l40 116-40 20z" fill="#4f7be0" />
    <path d="M188 4h-54L94 120l40 20z" fill="#e8505b" />
    <path d="M66 4h14l44 130-10 4zM174 4h-14l-44 130 10 4z" fill="#fff" opacity="0.75" />
    <circle cx="120" cy="198" r="88" fill="#f0a11f" />
    <circle cx="120" cy="198" r="70" fill="#ffd14f" />
    <path d="M68 178c6-16 16-26 30-32" stroke="#fff2c2" strokeWidth="9" strokeLinecap="round" fill="none" />
    <Face y={192} gap={28} r={12.5} cheek="#ff8a4d" />
  </g>
);

const Shuttlecock = () => (
  <g strokeLinejoin="round">
    <path d="M22 32l50 150h96l50-150-34 22-32-26-32 24-32-24-32 26z" fill="#fff" stroke="#c9d3e6" strokeWidth="5" />
    <path d="M66 62l28 118M98 50l12 130M142 50l-12 130M174 62l-28 118M50 100q70 26 140 0M62 140q58 22 116 0" stroke="#c9d3e6" strokeWidth="5" fill="none" />
    <path d="M62 176h116v14H62z" fill="#46b98a" />
    <path d="M58 190h124v26c0 44-26 70-62 70s-62-26-62-70z" fill="#ffe3bd" />
    <Face y={224} gap={25} r={11.5} />
  </g>
);

/* ── Music time ──────────────────────────────────────────── */

const Guitar = () => (
  <g strokeLinejoin="round" transform="rotate(20 120 160)">
    <rect x="98" y="-24" width="44" height="46" rx="10" fill="#8a4522" />
    <Dots at={[[92, -12], [92, 8], [148, -12], [148, 8]]} r={7} c="#ffd14f" />
    <path d="M107 16h26v110h-26z" fill="#a5652a" />
    <path d="M107 40h26M107 60h26M107 80h26" stroke="#ffd98a" strokeWidth="4" />
    <path d="M120 102c40 0 58 20 54 48-2 16 4 20 14 34 26 38 6 98-68 98s-94-60-68-98c10-14 16-18 14-34-4-28 14-48 54-48z" fill="#ff9a45" />
    <circle cx="120" cy="148" r="20" fill="#5a2d0c" />
    <path d="M113 16v228M127 16v228" stroke="#fff6df" strokeWidth="3" />
    <path d="M92 246h56" stroke="#5a2d0c" strokeWidth="11" strokeLinecap="round" />
    <Face y={196} gap={30} r={12} />
  </g>
);

const Drum = () => (
  <g strokeLinejoin="round">
    <path d="M150 88L222 18M90 88L18 18" stroke="#e8c08a" strokeWidth="11" strokeLinecap="round" />
    <Dots at={[[222, 18], [18, 18]]} r={14} c="#ff9a45" />
    <path d="M14 116h212v130c0 26-46 40-106 40S14 272 14 246z" fill="#ee4b55" />
    <path d="M14 140l40 124 44-110 22 128 22-128 44 110 40-124" stroke="#ffd14f" strokeWidth="6" fill="none" />
    <path d="M14 238c0 26 46 38 106 38s106-12 106-38v12c0 24-46 38-106 38S14 274 14 250z" fill="#f0a11f" />
    <ellipse cx="120" cy="114" rx="108" ry="34" fill="#f0a11f" />
    <ellipse cx="120" cy="110" rx="94" ry="26" fill="#fff6df" />
    <circle cx="120" cy="206" r="43" fill="#ee4b55" />
    <Face y={200} gap={24} r={12} mouth="open" cheek="#ffb3ba" />
  </g>
);

const MusicNote = () => (
  <g strokeLinejoin="round">
    <path d="M92 216V56l124-28v154" stroke="#6c49c9" strokeWidth="19" fill="none" strokeLinecap="round" />
    <path d="M92 56l124-28v38L92 94z" fill="#6c49c9" stroke="#6c49c9" strokeWidth="19" />
    <ellipse cx="178" cy="190" rx="46" ry="38" fill="#8f6be8" transform="rotate(-14 178 190)" />
    <ellipse cx="66" cy="222" rx="64" ry="54" fill="#8f6be8" transform="rotate(-10 66 222)" />
    <Face x={64} y={216} gap={23} r={11} mouth="open" />
  </g>
);

const Piano = () => (
  <g strokeLinejoin="round">
    <path d="M46 250v34M194 250v34" stroke="#27408a" strokeWidth="17" strokeLinecap="round" />
    <rect x="14" y="40" width="212" height="214" rx="26" fill="#3f78e0" />
    <path d="M14 66a26 26 0 0126-26h160a26 26 0 0126 26v6H14z" fill="#6f9ff5" />
    <path d="M4 164h232v60H4z" fill="#fff" stroke="#27408a" strokeWidth="5" />
    <path d="M37 164v60M70 164v60M103 164v60M137 164v60M170 164v60M203 164v60" stroke="#c9d3e6" strokeWidth="4" />
    <path d="M28 164h18v34H28zM61 164h18v34H61zM128 164h18v34h-18zM161 164h18v34h-18zM194 164h18v34h-18z" fill="#27346f" />
    <Face y={108} gap={34} r={13} mouth="open" cheek="#ff9fb4" />
  </g>
);

const Maraca = ({ x, turn, c, d, face }: { x: number; turn: number; c: string; d: string; face?: boolean }) => (
  <g transform={`rotate(${turn} ${x} 150)`}>
    <path d={`M${x} 160v118`} stroke="#b5804d" strokeWidth="18" strokeLinecap="round" />
    <ellipse cx={x} cy="102" rx="58" ry="74" fill={c} />
    <path d={`M${x - 56} 84q56 24 112 0v34q-56 24-112 0z`} fill={d} />
    <path d={`M${x - 42} 60q42 18 84 0`} stroke="#fff" strokeWidth="6" fill="none" />
    {face && <Face x={x} y={138} gap={21} r={9.5} />}
  </g>
);
const Maracas = () => (
  <g>
    <Maraca x={168} turn={20} c="#46c3a0" d="#ffd14f" />
    <Maraca x={80} turn={-12} c="#ff8a6b" d="#ffd14f" face />
  </g>
);

const Xylophone = () => (
  <g strokeLinejoin="round">
    <path d="M10 130l220 34M10 250l220-34" stroke="#b5804d" strokeWidth="14" strokeLinecap="round" />
    {['#ee4b55', '#ff9a45', '#ffd14f', '#5cc98a', '#4f9bd6', '#8f6be8'].map((c, i) => (
      <rect key={c} x={14 + i * 36} y={104 + i * 8} width="30" height={172 - i * 16} rx="11" fill={c} />
    ))}
    <path d="M60 78L176 32" stroke="#8a5a34" strokeWidth="9" strokeLinecap="round" />
    <circle cx="186" cy="28" r="20" fill="#ff86a8" />
    <circle cx="119" cy="190" r="45" fill="#fff" />
    <Face x={119} y={184} gap={19} r={10} />
  </g>
);

/* ── Flower garden ───────────────────────────────────────── */

const Stem = ({ y = 150 }: { y?: number }) => (
  <>
    <path d={`M120 ${y}V286`} stroke="#4fa356" strokeWidth="13" strokeLinecap="round" />
    <path d="M120 278C74 278 50 254 46 224c38 0 66 16 74 54zM120 278c46 0 70-24 74-54-38 0-66 16-74 54z" fill="#6cc26f" />
  </>
);

function PetalFlower({ n, rx, ry, reach, c, c2, eye, r, cheek }: { n: number; rx: number; ry: number; reach: number; c: string; c2?: string; eye: string; r: number; cheek?: string }) {
  return (
    <g>
      <Stem />
      {c2 &&
        Array.from({ length: n }, (_, i) => <ellipse key={`b${i}`} cx="120" cy={110 - reach} rx={rx} ry={ry} fill={c2} transform={`rotate(${((i + 0.5) * 360) / n} 120 110)`} />)}
      {Array.from({ length: n }, (_, i) => (
        <ellipse key={i} cx="120" cy={110 - reach} rx={rx} ry={ry} fill={c} transform={`rotate(${(i * 360) / n} 120 110)`} />
      ))}
      <circle cx="120" cy="110" r={r} fill={eye} />
      <Face y={104} gap={r * 0.44} r={r * 0.22} cheek={cheek} />
    </g>
  );
}

const Sunflower = () => <PetalFlower n={12} rx={17} ry={36} reach={68} c="#ffc42e" c2="#f0a11f" eye="#a5652a" r={50} cheek="#ff8a6b" />;
const Daisy = () => <PetalFlower n={10} rx={23} ry={40} reach={64} c="#ffffff" eye="#ffc94f" r={44} cheek="#ff8a6b" />;
const Cosmos = () => <PetalFlower n={6} rx={42} ry={44} reach={60} c="#ff86b0" c2="#e8558a" eye="#ffe27a" r={42} />;

const TulipPal = () => (
  <g strokeLinejoin="round">
    <Stem y={180} />
    <path d="M46 52c16 4 28 12 38 24 8-24 20-42 36-56 16 14 28 32 36 56 10-12 22-20 38-24 8 28 8 56 4 80-6 38-34 62-78 62s-72-24-78-62c-4-24-4-52 4-80z" fill="#f2607f" />
    <path d="M84 76c8-24 20-42 36-56 16 14 28 32 36 56-8 12-20 20-36 20s-28-8-36-20z" fill="#ff93a9" />
    <Face y={128} gap={30} r={12.5} cheek="#ffc2cf" />
  </g>
);

const LotusPal = () => (
  <g strokeLinejoin="round">
    <ellipse cx="120" cy="256" rx="116" ry="28" fill="#4fa97a" />
    <ellipse cx="120" cy="248" rx="104" ry="20" fill="#6cc796" />
    <path d="M120 238C60 242 12 208 2 144c40 0 76 22 96 56zM120 238c60 4 108-30 118-94-40 0-76 22-96 56z" fill="#ffb7d3" />
    <path d="M120 240C72 226 40 176 46 104c38 14 66 46 74 88zM120 240c48-14 80-64 74-136-38 14-66 46-74 88z" fill="#ff93bd" />
    <path d="M120 242c-42-26-60-64-58-104 6-40 28-70 58-92 30 22 52 52 58 92 2 40-16 78-58 104z" fill="#ffd3e4" />
    <Face y={158} gap={25} r={12} />
  </g>
);

const RosePal = () => (
  <g strokeLinejoin="round">
    <Stem y={180} />
    <path d="M72 186c14 22 82 22 96 0l22 10c-20 26-50 30-70 30s-50-4-70-30z" fill="#4fa356" />
    <path d="M22 106c-4-30 18-50 40-52 8-28 36-44 64-38 28-8 56 8 62 34 24 6 38 30 30 58-2 54-42 92-98 92s-94-38-98-94z" fill="#e23b52" />
    <path d="M62 54c18 24 94 30 126-4M74 74c20-30 78-34 92-8M98 62c10-16 40-16 46 0" stroke="#ff8494" strokeWidth="8" fill="none" strokeLinecap="round" />
    <Face y={126} gap={32} r={13} cheek="#ffb3ba" />
  </g>
);

/* ── Sunny sky ───────────────────────────────────────────── */

const SunPal = () => (
  <g transform="translate(12 18) scale(0.9)">
    {Array.from({ length: 12 }, (_, i) => (
      <path key={i} d="M106 44l14-38 14 38z" fill={i % 2 ? '#ffb62e' : '#ff8f3a'} stroke={i % 2 ? '#ffb62e' : '#ff8f3a'} strokeWidth="6" strokeLinejoin="round" transform={`rotate(${i * 30} 120 152)`} />
    ))}
    <circle cx="120" cy="152" r="92" fill="#ffd14f" />
    <path d="M52 124c8-20 20-32 38-40" stroke="#fff2c2" strokeWidth="11" strokeLinecap="round" fill="none" />
    <Face y={148} gap={34} r={14} mouth="open" cheek="#ff8a5c" />
  </g>
);

const puff = 'M56 222c-34 0-54-22-54-50 0-30 22-50 50-50 4-40 34-66 72-66 36 0 62 20 70 54 28 2 46 24 46 52 0 34-24 60-58 60z';

const CloudPal = () => (
  <g>
    <path d={puff} fill="#fff" />
    <path d="M56 222c-34 0-54-22-54-50 24 28 70 36 120 34 50 0 92-6 118-36-2 30-26 52-58 52z" fill="#dbe8fa" />
    <Face y={144} gap={34} r={14} />
    <g fill="#8ed3f5">
      {[[62, 244], [120, 252], [178, 244]].map(([x, y]) => (
        <path key={x} d={`M${x} ${y}q18 26 0 34q-18-8 0-34z`} />
      ))}
    </g>
  </g>
);

const StormPal = () => (
  <g strokeLinejoin="round">
    <path d="M126 200l-40 50h30l-16 40 56-54h-30l22-36z" fill="#ffd14f" stroke="#f0a11f" strokeWidth="5" />
    <path d={puff} fill="#8f9cd6" transform="translate(0 -14)" />
    <path d="M44 118c4-26 18-42 38-50" stroke="#bcc6f0" strokeWidth="11" strokeLinecap="round" fill="none" />
    <Face y={134} gap={34} r={14} mouth="open" />
  </g>
);

const RainbowPal = () => (
  <g>
    <g fill="none" strokeWidth="21">
      <path d="M22 232v-42a98 98 0 01196 0v42" stroke="#f2607f" />
      <path d="M42 232v-42a78 78 0 01156 0v42" stroke="#ffa860" />
      <path d="M62 232v-42a58 58 0 01116 0v42" stroke="#ffd970" />
      <path d="M82 232v-42a38 38 0 0176 0v42" stroke="#62c9a8" />
    </g>
    <g fill="#fff">
      <path d="M8 262c-20-12-8-40 14-36 6-22 42-20 46 2 24-4 34 24 16 36-18 10-58 10-76-2zM156 262c-20-12-8-40 14-36 6-22 42-20 46 2 24-4 34 24 16 36-18 10-58 10-76-2z" />
    </g>
    <Eyes y={112} gap={30} r={11} />
    <Smile y={132} w={13} s={5} />
    <Cheeks y={134} gap={52} />
  </g>
);

const DropPal = () => (
  <g>
    <path d="M120 10c24 48 84 92 84 168 0 62-38 104-84 104s-84-42-84-104C36 102 96 58 120 10z" fill="#5fb6ea" />
    <path d="M64 178c2-28 14-50 30-70" stroke="#c3e6fa" strokeWidth="13" strokeLinecap="round" fill="none" />
    <Face y={186} gap={32} r={14} mouth="open" />
  </g>
);

const UmbrellaPal = () => (
  <g strokeLinejoin="round">
    <path d="M120 130v120c0 40-52 40-52 4" stroke="#8a5a34" strokeWidth="12" fill="none" strokeLinecap="round" />
    <path d="M120 24V6" stroke="#8a5a34" strokeWidth="11" strokeLinecap="round" />
    <path d="M4 150C6 74 54 22 120 22s114 52 116 128c-14-18-40-18-54 0-16-20-46-20-62 0-16-20-46-20-62 0-14-18-40-18-54 0z" fill="#ff8a6b" />
    <path d="M58 150C60 92 84 46 120 22c36 24 60 70 62 128-16-20-46-20-62 0-16-20-46-20-62 0z" fill="#ffd14f" />
    <Face y={96} gap={24} r={11.5} cheek="#ff7a5c" />
  </g>
);

/* ── Sri Lanka ───────────────────────────────────────────── */

const KingCoconut = () => (
  <g strokeLinejoin="round">
    <path d="M152 46L186-6" stroke="#ee4b55" strokeWidth="11" strokeLinecap="round" />
    <path d="M22 168C22 90 64 40 120 40s98 50 98 128c0 72-44 118-98 118S22 240 22 168z" fill="#ffa02e" />
    <path d="M44 156c4-38 18-64 40-80" stroke="#ffd08a" strokeWidth="12" strokeLinecap="round" fill="none" />
    <ellipse cx="124" cy="58" rx="54" ry="22" fill="#fff6df" />
    <ellipse cx="124" cy="58" rx="36" ry="12" fill="#d9c09a" />
    <path d="M66 66c-22-26-50-28-66-14 18 22 42 28 66 14z" fill="#4fb565" />
    <Face y={162} gap={34} r={14} mouth="open" cheek="#ff6f4d" />
  </g>
);

export const ROAD = { Car, SchoolBus, FireEngine, TukTuk, Train, Tractor };
export const AIR = { Plane, Helicopter, HotAir, Kite, Airship, Parachute };
export const VOYAGE = { Sailboat, Ship, Submarine, Lighthouse, Treasure, Bottle };
export const SCHOOL = { Backpack, Pencil, Notebook, Eraser, Globe, AlarmClock };
export const LAB = { Flask, Magnet, Microscope, Bulb, Telescope, Atom };
export const FRUIT = { Pineapple, Watermelon, Strawberry, Banana, Apple, Orange };
export const SWEETS = { IceCream, Cupcake, Donut, Lollipop, Cookie, Popsicle };
export const SPORTS = { Football, Basketball, Cricket, Trophy, Medal, Shuttlecock };
export const MUSIC = { Guitar, Drum, MusicNote, Piano, Maracas, Xylophone };
export const FLOWERS = { Sunflower, TulipPal, Daisy, LotusPal, RosePal, Cosmos };
export const SKY = { SunPal, CloudPal, RainbowPal, DropPal, UmbrellaPal, StormPal };
export const LANKA = { PeraheraElephant, Peacock, GalleLighthouse, TukTukRed, KingCoconut, Leopard };
