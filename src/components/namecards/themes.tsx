/**
 * Name card templates. Adding one is a single entry here: its colours, its characters and a backdrop.
 * The text, sizes and printing are shared by all of them (NameCard.tsx).
 *
 * Every card is drawn on a 900 × 400 grid: 10 units = 1 mm of the printed 90 × 40 mm card.
 */
import type { ComponentType, ReactNode } from 'react';
import { FRIENDS, Flower, SEA, SPACE, Star, Twinkle } from './art';
import { BIRDS, BUGS, BUTTERFLIES, DINOS, FARM, JUNGLE, MAGIC, MONSTERS, OWLS, SNOW } from './art-animals';
import { AIR, FLOWERS, FRUIT, LAB, LANKA, MUSIC, ROAD, SCHOOL, SKY, SPORTS, SWEETS, VOYAGE } from './art-things';
import { BOLD, Cloud, DEEP, Flakes, Grass, Grid, Hexes, Leaf, Note, PAPER, PASTEL, Petals, Polka, Rays, Sprinkles, StarField, Stripes, Waves, type Palette } from './backdrops';

export interface CardVariant {
  Art: ComponentType;
  /** Card background. */
  base: string;
  /** Names and values. */
  ink: string;
  /** Captions and writing lines. */
  line: string;
  /** Two supporting colours for the backdrop. */
  a: string;
  b: string;
}

export interface CardTheme {
  id: string;
  name: string;
  hint: string;
  variants: CardVariant[];
  /** Outline drawn just inside the card edge. */
  outline?: boolean;
  /** Round dots just inside the card edge, instead of the outline. */
  dotted?: boolean;
  /** White writing panel, for coloured cards. */
  panel?: { x: number; w: number; kind?: 'scallop' | 'blob' | 'stitch' };
  /** Each line of text on its own white pill, instead of a panel. */
  pills?: boolean;
  /** White edge round the character, like a cut-out sticker. */
  sticker?: boolean;
  /** Where the text sits. */
  text: { x: number; w: number };
  /** Where the character stands: top left corner and scale of its 240 × 300 box. */
  art: { x: number; y: number; s: number };
  /** Drawn under the panel, the text and the character. `i` is the card's number, for small variations. */
  Back: (p: { v: CardVariant; i: number }) => ReactNode;
  /** Drawn over the panel, under the character. */
  Front?: (p: { v: CardVariant; i: number }) => ReactNode;
  /** Drawn over the character, under the text. */
  Over?: (p: { v: CardVariant; i: number }) => ReactNode;
}

const friends: CardTheme = {
  id: 'friends',
  name: 'Forest friends',
  hint: 'Bear, bunny, fox, panda…',
  outline: true,
  text: { x: 366, w: 462 },
  art: { x: 52, y: 72, s: 1.02 },
  variants: [
    { Art: FRIENDS.Bear, base: '#ffffff', ink: '#5b3a12', line: '#eaa92c', a: '#ffefc6', b: '#e2f3d3' },
    { Art: FRIENDS.Bunny, base: '#ffffff', ink: '#6b2440', line: '#f08aa8', a: '#ffdbe5', b: '#fff0c9' },
    { Art: FRIENDS.Frog, base: '#ffffff', ink: '#28501a', line: '#6cb544', a: '#dff3c9', b: '#d3eefb' },
    { Art: FRIENDS.Fox, base: '#ffffff', ink: '#6b300f', line: '#f08038', a: '#ffe0c9', b: '#e2f3d3' },
    { Art: FRIENDS.Koala, base: '#ffffff', ink: '#2b3a5c', line: '#7f9bd0', a: '#dbe6fa', b: '#ffe1ea' },
    { Art: FRIENDS.Panda, base: '#ffffff', ink: '#1f4a45', line: '#45b09f', a: '#d2f1ea', b: '#ffe6c9' },
    { Art: FRIENDS.Cat, base: '#ffffff', ink: '#43307a', line: '#9c7fe0', a: '#e8deff', b: '#ffe1ea' },
    { Art: FRIENDS.Lion, base: '#ffffff', ink: '#633610', line: '#dc8d3c', a: '#ffe9c2', b: '#dff3c9' },
  ],
  Back: ({ v }) => (
    <>
      <path d="M400 0h330c-4 46-40 66-82 56-44-10-60-32-104-24-46 8-54 44-92 40-34-4-50-36-52-72z" fill={v.a} />
      <path d="M300 400c34-58 96-84 152-68 60 18 82 46 136 30 60-18 106 0 126 38z" fill={v.b} />
    </>
  ),
  Front: ({ v, i }) => {
    const petals = ['#ff8796', '#ffc94f', '#8fb4ff', '#c79cf5'];
    return (
      <>
        <Flower x={44} y={322} s={0.82} c={petals[i % 4]} />
        <Flower x={322} y={314} s={0.88} c={petals[(i + 1) % 4]} />
        <Flower x={856} y={316} s={0.95} c={petals[(i + 2) % 4]} />
        <circle cx="842" cy="52" r="7" fill={v.line} opacity="0.5" />
        <circle cx="864" cy="74" r="4.5" fill={v.line} opacity="0.5" />
        <circle cx="44" cy="52" r="5" fill={v.line} opacity="0.5" />
      </>
    );
  },
};

const sea: CardTheme = {
  id: 'sea',
  name: 'Under the sea',
  hint: 'Octopus, whale, turtle…',
  panel: { x: 40, w: 590 },
  text: { x: 76, w: 500 },
  art: { x: 622, y: 62, s: 1.04 },
  variants: [
    { Art: SEA.Octopus, base: '#1fa9b8', ink: '#0f3d4c', line: '#1fa9b8', a: '#168d9c', b: '#ffd45c' },
    { Art: SEA.Whale, base: '#ffd24d', ink: '#4a3505', line: '#dd9d10', a: '#f5bb27', b: '#ffffff' },
    { Art: SEA.Clownfish, base: '#2f6fd0', ink: '#12305f', line: '#2f6fd0', a: '#245ab0', b: '#8ee3f5' },
    { Art: SEA.Jellyfish, base: '#5a4bc4', ink: '#2b2266', line: '#6d5fd3', a: '#483ba8', b: '#ffb3d0' },
    { Art: SEA.Turtle, base: '#ffac7d', ink: '#5c2a0f', line: '#ee7f45', a: '#f89560', b: '#fff0c9' },
    { Art: SEA.Crab, base: '#8fdcd3', ink: '#114a45', line: '#35a598', a: '#6fcbc0', b: '#ffffff' },
    { Art: SEA.Puffer, base: '#2c9ad6', ink: '#0d3b57', line: '#2c9ad6', a: '#2283bb', b: '#ffffff' },
    { Art: SEA.Starfish, base: '#17808f', ink: '#0b3a42', line: '#17808f', a: '#106a77', b: '#ffd45c' },
  ],
  Back: ({ v, i }) => (
    <>
      <path d="M0 338c60-30 118-26 178 0s118 28 180 0 118-28 180 0 120 28 180 0 122-28 182 0v62H0z" fill={v.a} />
      {/* seaweed behind the character */}
      <g fill="none" stroke={v.a} strokeWidth="15" strokeLinecap="round">
        <path d="M858 396c-18-34 16-54 0-90s14-48 2-80" />
        <path d="M664 396c16-28-14-46 0-76" />
      </g>
      <g fill={v.b}>
        <circle cx={662 + (i % 3) * 6} cy="44" r="11" opacity="0.75" />
        <circle cx="692" cy="24" r="6" opacity="0.6" />
        <circle cx="852" cy={46 + (i % 2) * 10} r="13" opacity="0.7" />
        <circle cx="874" cy="84" r="6" opacity="0.6" />
        <circle cx="20" cy="120" r="6" opacity="0.6" />
        <circle cx="22" cy="300" r="8" opacity="0.6" />
      </g>
    </>
  ),
};

const space: CardTheme = {
  id: 'space',
  name: 'Outer space',
  hint: 'Rocket, astronaut, alien…',
  panel: { x: 270, w: 590 },
  text: { x: 322, w: 500 },
  art: { x: 26, y: 56, s: 1.02 },
  variants: [
    { Art: SPACE.Rocket, base: '#24408f', ink: '#1b2b60', line: '#4f7be0', a: '#2e50ad', b: '#ffd14f' },
    { Art: SPACE.Alien, base: '#5b3aa8', ink: '#34206b', line: '#8a63dc', a: '#6d4abf', b: '#ffd14f' },
    { Art: SPACE.Planet, base: '#1c6f8c', ink: '#0d3a4b', line: '#2c96b8', a: '#2783a2', b: '#fff0c2' },
    { Art: SPACE.Astronaut, base: '#f2754e', ink: '#6b260f', line: '#ec6a41', a: '#f88d69', b: '#ffe9a8' },
    { Art: SPACE.Ufo, base: '#1b2454', ink: '#1b2454', line: '#6c7bd0', a: '#27326e', b: '#ffd14f' },
    { Art: SPACE.Robot, base: '#f0708f', ink: '#5c1730', line: '#ea6686', a: '#f58ea7', b: '#ffffff' },
    { Art: SPACE.Moon, base: '#36307d', ink: '#262160', line: '#7a70d6', a: '#463f97', b: '#ffdf7e' },
    { Art: SPACE.Comet, base: '#2a5fb8', ink: '#14356e', line: '#4a86e8', a: '#3b72cc', b: '#ffffff' },
  ],
  Back: ({ v, i }) => (
    <>
      <circle cx="70" cy="372" r="150" fill={v.a} />
      <circle cx="846" cy="28" r="92" fill={v.a} />
      <circle cx="246" cy="30" r="13" fill={v.a} />
      <Twinkle x={40} y={42} r={17} c={v.b} />
      <Twinkle x={30} y={306} r={12} c={v.b} o={0.9} />
      <Star x={880} y={366} r={11} c={v.b} turn={12} />
      <g fill={v.b}>
        <circle cx="90" cy="24" r="4" opacity="0.9" />
        <circle cx="880" cy={120 + (i % 3) * 30} r="5" opacity="0.8" />
        <circle cx="20" cy="180" r="4" opacity="0.8" />
        <circle cx="520" cy="18" r="4" opacity="0.8" />
        <circle cx="640" cy="382" r="4" opacity="0.8" />
        <circle cx="400" cy="384" r="3" opacity="0.8" />
      </g>
    </>
  ),
};

/** Pairs characters with colours, in order: set([Fox, BOLD.teal], …). */
const set = (...list: [ComponentType, Palette][]): CardVariant[] => list.map(([Art, [base, ink, line, a, b]]) => ({ Art, base, ink, line, a, b }));

/* Where things go. The character stands on the left or on the right, beside a panel, pills or plain text. */
const ART_L = { x: 26, y: 56, s: 1.02 };
const ART_R = { x: 634, y: 58, s: 1.02 };
const PANEL_L = { panel: { x: 40, w: 590 }, text: { x: 80, w: 496 }, art: ART_R };
const PANEL_R = { panel: { x: 270, w: 590 }, text: { x: 322, w: 496 }, art: ART_L };
const PILLS_L = { pills: true, text: { x: 64, w: 530 }, art: ART_R };
const PILLS_R = { pills: true, text: { x: 320, w: 530 }, art: ART_L };
const OPEN_L = { text: { x: 60, w: 520 }, art: { x: 620, y: 62, s: 1 } };
const OPEN_R = { text: { x: 336, w: 506 }, art: { x: 46, y: 62, s: 1 } };

const jungle: CardTheme = {
  id: 'jungle',
  name: 'Jungle safari',
  hint: 'Tiger, monkey, elephant…',
  outline: true,
  ...OPEN_L,
  variants: set(
    [JUNGLE.Tiger, PAPER.leaf],
    [JUNGLE.Elephant, PAPER.honey],
    [JUNGLE.Monkey, PAPER.aqua],
    [JUNGLE.Zebra, PAPER.peach],
    [JUNGLE.Giraffe, PAPER.leaf],
    [JUNGLE.Hippo, PAPER.lilac],
  ),
  Back: ({ v }) => (
    <>
      <path d="M560 400c10-70 70-110 150-112 90 0 160 40 200 112z" fill={v.a} />
      <path d="M0 0h230c-20 34-60 34-96 28-40-8-66 22-134 20z" fill={v.a} />
      <Leaf x={906} y={40} s={0.82} turn={-112} c="#7ccb74" rib="#5fb258" />
      <Leaf x={900} y={-14} s={0.7} turn={-146} c="#4fa863" rib="#3d8f50" />
      <Leaf x={590} y={412} s={0.52} turn={-24} c="#7ccb74" rib="#5fb258" />
      <Leaf x={612} y={412} s={0.42} turn={26} c="#4fa863" rib="#3d8f50" />
      <Leaf x={906} y={408} s={0.62} turn={-36} c="#4fa863" rib="#3d8f50" />
    </>
  ),
};

const farm: CardTheme = {
  id: 'farm',
  name: 'On the farm',
  hint: 'Cow, piglet, lamb…',
  ...PANEL_L,
  variants: set([FARM.Cow, BOLD.sky], [FARM.Pig, BOLD.green], [FARM.Sheep, BOLD.coral], [FARM.Chick, BOLD.blue], [FARM.Puppy, BOLD.mint], [FARM.Duck, BOLD.teal]),
  Back: ({ v }) => (
    <>
      <circle cx="850" cy="46" r="58" fill="#ffe07a" />
      <Cloud x={650} y={26} s={0.72} o={0.85} />
      <path d="M0 330c120-40 260-30 420-6s320 12 480-34v110H0z" fill={v.a} />
      <path d="M0 372c160-26 320-14 480-6s290-6 420-26v60H0z" fill="#fff" opacity="0.28" />
      <g stroke="#fff" strokeWidth="13" strokeLinecap="round">
        <path d="M640 330h260M640 358h260" strokeWidth="9" />
        <path d="M660 312v66M878 312v66" />
      </g>
    </>
  ),
};

const owls: CardTheme = {
  id: 'owls',
  name: 'Wise owls',
  hint: 'Six owls on a starry night',
  ...OPEN_R,
  variants: set([OWLS.OwlPlain, DEEP.night], [OWLS.OwlGlasses, DEEP.forest], [OWLS.OwlBow, DEEP.sea], [OWLS.OwlSleepy, DEEP.plum], [OWLS.OwlGrad, DEEP.rust], [OWLS.OwlScarf, DEEP.wine]),
  Back: ({ v }) => (
    <>
      <StarField c={v.b} />
      <circle cx="166" cy="206" r="158" fill={v.a} />
      <path d="M848 14a24 24 0 1019 35 20 20 0 01-19-35z" fill={v.b} />
      <path d="M-10 352c90-16 190-14 296 6 22 4 40-8 52-22" stroke="#8a5a34" strokeWidth="17" fill="none" strokeLinecap="round" />
      <path d="M306 350c10-22 28-30 48-28-4 20-22 32-48 28zM26 350c-12-20-8-36 4-48 14 14 14 32-4 48z" fill="#7ccb74" />
    </>
  ),
};

const bugs: CardTheme = {
  id: 'bugs',
  name: 'Garden bugs',
  hint: 'Ladybird, bee, snail…',
  outline: true,
  ...OPEN_L,
  variants: set([BUGS.Ladybird, PAPER.leaf], [BUGS.Bee, PAPER.ice], [BUGS.Snail, PAPER.honey], [BUGS.Caterpillar, PAPER.rose], [BUGS.Dragonfly, PAPER.aqua], [BUGS.Mushroom, PAPER.lilac]),
  Back: ({ v, i }) => (
    <>
      <circle cx="748" cy="212" r="160" fill={v.a} />
      <Grass c="#7ccb74" />
      <path d="M480 26c48-24 70 18 44 24-24 4-18-32 22-32 34 0 42 26 78 18" fill="none" stroke={v.line} strokeWidth="4.5" strokeDasharray="0.1 13" strokeLinecap="round" />
      <Flower x={250} y={372} s={0.6} c={['#ff8796', '#ffc94f', '#8fb4ff'][i % 3]} stem={false} />
      <Flower x={520} y={374} s={0.66} c={['#c79cf5', '#ff8796', '#ffc94f'][i % 3]} stem={false} />
    </>
  ),
};

const butterflies: CardTheme = {
  id: 'butterflies',
  name: 'Butterflies',
  hint: 'Six patterned butterflies',
  ...PANEL_R,
  panel: { x: 270, w: 596, kind: 'blob' },
  variants: set(
    [BUTTERFLIES.ButterflyPink, PASTEL.mint],
    [BUTTERFLIES.ButterflyBlue, PASTEL.sun],
    [BUTTERFLIES.ButterflyOrange, PASTEL.lilac],
    [BUTTERFLIES.ButterflyTeal, PASTEL.peach],
    [BUTTERFLIES.ButterflyViolet, PASTEL.pink],
    [BUTTERFLIES.ButterflyYellow, PASTEL.sky],
  ),
  Back: ({ v }) => (
    <>
      <circle cx="148" cy="214" r="168" fill={v.a} />
      <path d="M700 0h200v130c-40 20-60-30-104-34-50-4-90-30-96-96z" fill={v.a} />
      <path d="M560 400c20-50 80-40 120-40 60 0 90-60 220-40v80z" fill={v.a} />
      <Flower x={40} y={54} s={0.66} c={v.line} stem={false} />
      <Flower x={858} y={44} s={0.72} c={v.line} stem={false} />
      <Flower x={262} y={366} s={0.6} c="#fff" eye={v.line} stem={false} />
      <Flower x={42} y={358} s={0.5} c="#fff" eye={v.line} stem={false} />
    </>
  ),
};

const birds: CardTheme = {
  id: 'birds',
  name: 'Little birds',
  hint: 'Flamingo, toucan, parrot…',
  ...PILLS_L,
  variants: set([BIRDS.Flamingo, BOLD.teal], [BIRDS.Toucan, BOLD.sun], [BIRDS.Kingfisher, BOLD.coral], [BIRDS.Parrot, BOLD.sky], [BIRDS.Swan, BOLD.violet], [BIRDS.Robin, BOLD.mint]),
  Back: ({ v }) => (
    <>
      <circle cx="758" cy="206" r="178" fill={v.a} />
      <Cloud x={430} y={10} s={0.8} o={0.55} />
      <Cloud x={-30} y={346} s={1.1} o={0.5} />
      <Leaf x={908} y={60} s={0.56} turn={-96} c={v.b} rib={v.a} />
      <Leaf x={900} y={-12} s={0.56} turn={-140} c={v.b} rib={v.a} />
      <Leaf x={604} y={414} s={0.46} turn={-8} c={v.b} rib={v.a} />
      <Leaf x={626} y={414} s={0.36} turn={42} c={v.b} rib={v.a} />
    </>
  ),
};

const snow: CardTheme = {
  id: 'snow',
  name: 'Snow day',
  hint: 'Penguin, polar bear, seal…',
  ...PANEL_L,
  variants: set([SNOW.Penguin, BOLD.sky], [SNOW.PolarBear, BOLD.blue], [SNOW.Snowman, BOLD.violet], [SNOW.Seal, BOLD.mint], [SNOW.Reindeer, BOLD.teal], [SNOW.Walrus, PASTEL.sky]),
  Back: ({ v }) => (
    <>
      <path d="M560 400l130-230 84 120 60-84 130 194z" fill={v.a} />
      <Flakes c="#fff" />
      <path d="M0 352c120-34 240-20 380-4s340 12 520-22v74H0z" fill="#fff" />
      <path d="M0 384c200-24 420 0 600-8s220-16 300-22v46H0z" fill={v.a} opacity="0.35" />
    </>
  ),
};

const dinos: CardTheme = {
  id: 'dinos',
  name: 'Dino park',
  hint: 'T-rex, triceratops, stegosaurus…',
  sticker: true,
  ...PANEL_R,
  variants: set([DINOS.Trex, BOLD.orange], [DINOS.LongNeck, BOLD.sun], [DINOS.Tricera, BOLD.mint], [DINOS.Stego, BOLD.teal], [DINOS.Ptero, BOLD.blue], [DINOS.DinoEgg, BOLD.pink]),
  Back: ({ v }) => (
    <>
      <Rays x={148} y={214} c={v.a} n={11} />
      <Leaf x={-8} y={70} s={0.5} turn={70} c="#4fa863" rib="#3d8f50" />
      <Leaf x={-6} y={10} s={0.5} turn={112} c="#7ccb74" rib="#5fb258" />
      <Leaf x={900} y={412} s={0.5} turn={-50} c="#7ccb74" rib="#5fb258" />
      <Leaf x={904} y={412} s={0.5} turn={-14} c="#4fa863" rib="#3d8f50" />
    </>
  ),
};

const magic: CardTheme = {
  id: 'magic',
  name: 'Magic land',
  hint: 'Unicorn, dragon, mermaid…',
  ...PANEL_R,
  panel: { x: 270, w: 596, kind: 'scallop' },
  variants: set([MAGIC.Unicorn, BOLD.violet], [MAGIC.Dragon, BOLD.pink], [MAGIC.Mermaid, BOLD.sun], [MAGIC.FrogPrince, PASTEL.lilac], [MAGIC.Castle, BOLD.sky], [MAGIC.Wand, BOLD.teal]),
  Back: ({ v }) => (
    <>
      <g fill="none" strokeWidth="26">
        <path d="M-30 330a180 180 0 01360 0" stroke="#ffb3cb" />
        <path d="M-4 330a154 154 0 01308 0" stroke="#ffe59a" />
        <path d="M22 330a128 128 0 01256 0" stroke="#b5ecdf" />
      </g>
      <Cloud x={-40} y={324} s={1.3} o={0.9} />
      <Cloud x={176} y={340} s={1} o={0.9} />
      <Twinkle x={36} y={44} r={17} c={v.b} />
      <Twinkle x={250} y={50} r={13} c="#fff" />
      <Star x={882} y={26} r={12} c={v.b} turn={14} />
      <Star x={884} y={374} r={12} c={v.b} turn={-10} />
    </>
  ),
};

const road: CardTheme = {
  id: 'road',
  name: 'On the road',
  hint: 'Car, school bus, tuk-tuk…',
  ...PILLS_R,
  variants: set([ROAD.Car, BOLD.sky], [ROAD.SchoolBus, BOLD.blue], [ROAD.TukTuk, BOLD.orange], [ROAD.FireEngine, BOLD.mint], [ROAD.Train, BOLD.sun], [ROAD.Tractor, BOLD.coral]),
  Back: ({ v }) => (
    <>
      <path d="M0 346V196h54v-46h66v70h44v-92h74v118h58v-64h60v84h70v-60h62v80h84v-104h66v64h62v-96h70v120h66v-50h64v126z" fill={v.a} />
      <Cloud x={222} y={14} s={0.62} o={0.85} />
      <Cloud x={716} y={-12} s={0.9} o={0.7} />
      <path d="M0 342h900v58H0z" fill="#4a4560" />
      <path d="M20 372h900" stroke="#fff" strokeWidth="7" strokeDasharray="44 30" />
    </>
  ),
};

const air: CardTheme = {
  id: 'air',
  name: 'Up in the air',
  hint: 'Plane, balloon, kite…',
  ...OPEN_L,
  variants: set([AIR.Plane, DEEP.azure], [AIR.HotAir, DEEP.sea], [AIR.Helicopter, DEEP.plum], [AIR.Kite, DEEP.night], [AIR.Airship, DEEP.wine], [AIR.Parachute, DEEP.forest]),
  Back: ({ v }) => (
    <>
      <circle cx="742" cy="206" r="154" fill={v.a} />
      <Cloud x={630} y={318} s={1.1} o={0.95} />
      <Cloud x={800} y={40} s={0.8} o={0.9} />
      <Cloud x={-46} y={350} s={1.1} o={0.28} />
      <Cloud x={330} y={-22} s={0.9} o={0.28} />
      <path d="M420 366c70 22 120 12 160-14" fill="none" stroke={v.b} strokeWidth="5" strokeDasharray="14 14" strokeLinecap="round" />
    </>
  ),
};

const voyage: CardTheme = {
  id: 'voyage',
  name: 'Sea voyage',
  hint: 'Sailboat, submarine, treasure…',
  ...PANEL_R,
  panel: { x: 270, w: 590, kind: 'stitch' },
  variants: set([VOYAGE.Sailboat, BOLD.teal], [VOYAGE.Submarine, BOLD.blue], [VOYAGE.Lighthouse, BOLD.sun], [VOYAGE.Ship, BOLD.coral], [VOYAGE.Treasure, BOLD.mint], [VOYAGE.Bottle, BOLD.violet]),
  Back: ({ v }) => (
    <>
      <circle cx="76" cy="76" r="50" fill={v.b} />
      <Cloud x={172} y={34} s={0.62} o={0.85} />
      <Waves y={318} c={v.a} step={110} />
    </>
  ),
  Over: () => (
    <>
      <Waves y={352} c="#5fb6ea" />
      <Waves y={378} c="#3f97d3" step={120} h={-18} />
    </>
  ),
};

const school: CardTheme = {
  id: 'school',
  name: 'School bag pals',
  hint: 'Pencil, backpack, globe…',
  outline: true,
  ...OPEN_L,
  variants: set([SCHOOL.Backpack, PAPER.honey], [SCHOOL.Pencil, PAPER.ice], [SCHOOL.Globe, PAPER.rose], [SCHOOL.Notebook, PAPER.aqua], [SCHOOL.AlarmClock, PAPER.leaf], [SCHOOL.Eraser, PAPER.lilac]),
  Back: ({ v }) => (
    <>
      <Grid c={v.a} />
      <path d="M36 70c0-18 12-26 28-26h510c18 0 26 10 26 26v266c0 16-10 24-26 24H64c-18 0-28-8-28-24z" fill="#fff" />
      <circle cx="742" cy="206" r="154" fill={v.a} />
      <g fill="none" stroke={v.line} strokeWidth="6" strokeLinecap="round" opacity="0.75">
        <path d="M606 44h26M619 31v26M856 356h24M872 40l-18 18M854 40l18 18" />
        <circle cx="612" cy="366" r="11" />
      </g>
    </>
  ),
};

const lab: CardTheme = {
  id: 'lab',
  name: 'Little lab',
  hint: 'Flask, magnet, telescope…',
  ...OPEN_R,
  variants: set([LAB.Flask, DEEP.night], [LAB.Magnet, DEEP.sea], [LAB.Bulb, DEEP.plum], [LAB.Atom, DEEP.azure], [LAB.Telescope, DEEP.forest], [LAB.Microscope, DEEP.rust]),
  Back: ({ v }) => (
    <>
      <Hexes x={712} y={14} s={0.9} c={v.a} />
      <Hexes x={540} y={392} s={0.9} c={v.a} />
      <circle cx="166" cy="208" r="158" fill={v.a} />
      <g fill={v.b}>
        <circle cx="30" cy="48" r="9" />
        <circle cx="56" cy="26" r="5" />
        <circle cx="318" cy="366" r="8" />
        <circle cx="342" cy="384" r="5" />
        <circle cx="868" cy="350" r="9" opacity="0.9" />
        <circle cx="844" cy="372" r="5" opacity="0.9" />
      </g>
    </>
  ),
};

const fruit: CardTheme = {
  id: 'fruit',
  name: 'Happy fruit',
  hint: 'Pineapple, melon, strawberry…',
  ...PANEL_L,
  sticker: true,
  variants: set([FRUIT.Pineapple, PASTEL.pink], [FRUIT.Watermelon, PASTEL.sun], [FRUIT.Strawberry, PASTEL.mint], [FRUIT.Banana, PASTEL.lilac], [FRUIT.Orange, PASTEL.sky], [FRUIT.Apple, PASTEL.peach]),
  Back: ({ v }) => <Stripes c={v.a} />,
};

const sweets: CardTheme = {
  id: 'sweets',
  name: 'Sweet treats',
  hint: 'Ice cream, cupcake, donut…',
  ...PANEL_R,
  panel: { x: 270, w: 596, kind: 'scallop' },
  sticker: true,
  variants: set([SWEETS.IceCream, BOLD.sky], [SWEETS.Cupcake, BOLD.mint], [SWEETS.Donut, BOLD.sun], [SWEETS.Lollipop, BOLD.teal], [SWEETS.Cookie, BOLD.pink], [SWEETS.Popsicle, BOLD.violet]),
  Back: ({ i }) => <Sprinkles shift={i} />,
};

const sports: CardTheme = {
  id: 'sports',
  name: 'Sports day',
  hint: 'Football, cricket, trophy…',
  ...PILLS_L,
  sticker: true,
  variants: set([SPORTS.Football, BOLD.green], [SPORTS.Cricket, BOLD.sky], [SPORTS.Basketball, BOLD.blue], [SPORTS.Trophy, BOLD.violet], [SPORTS.Shuttlecock, BOLD.orange], [SPORTS.Medal, BOLD.teal]),
  Back: ({ v }) => <Rays x={756} y={210} c={v.a} n={13} />,
};

const music: CardTheme = {
  id: 'music',
  name: 'Music time',
  hint: 'Guitar, drum, piano…',
  ...OPEN_R,
  variants: set([MUSIC.Guitar, DEEP.sea], [MUSIC.Drum, DEEP.night], [MUSIC.Piano, DEEP.wine], [MUSIC.Maracas, DEEP.plum], [MUSIC.Xylophone, DEEP.forest], [MUSIC.MusicNote, DEEP.rust]),
  Back: ({ v }) => (
    <>
      <circle cx="166" cy="208" r="158" fill={v.a} />
      <g fill="none" stroke={v.a} strokeWidth="5">
        {[0, 1, 2, 3].map((k) => (
          <path key={k} d={`M300 ${10 + k * 10}c160-24 300 24 620-4`} />
        ))}
        {[0, 1, 2].map((k) => (
          <path key={`b${k}`} d={`M300 ${366 + k * 13}c160-24 300 24 620-4`} />
        ))}
      </g>
      <Note x={840} y={48} s={0.62} c={v.b} two />
      <Note x={764} y={44} s={0.54} c={v.b} />
      <Note x={34} y={74} s={0.7} c={v.b} />
      <Note x={300} y={376} s={0.6} c={v.b} />
    </>
  ),
};

const flowers: CardTheme = {
  id: 'flowers',
  name: 'Flower garden',
  hint: 'Sunflower, tulip, lotus…',
  dotted: true,
  ...OPEN_R,
  variants: set([FLOWERS.Sunflower, PAPER.honey], [FLOWERS.TulipPal, PAPER.rose], [FLOWERS.Daisy, PAPER.leaf], [FLOWERS.LotusPal, PAPER.aqua], [FLOWERS.RosePal, PAPER.peach], [FLOWERS.Cosmos, PAPER.lilac]),
  Back: ({ v }) => (
    <>
      <path d="M24 140c0-80 60-116 142-116s142 36 142 116v236H24z" fill={v.a} />
      <path d="M24 330c60-30 210-34 284 0v46H24z" fill="#a9dc94" />
      <Flower x={856} y={50} s={0.62} c={v.line} stem={false} />
      <circle cx="820" cy="42" r="6" fill={v.line} opacity="0.5" />
      <circle cx="864" cy="92" r="6" fill={v.line} opacity="0.5" />
      <Flower x={858} y={352} s={0.5} c={v.line} stem={false} />
    </>
  ),
};

const sky: CardTheme = {
  id: 'sky',
  name: 'Sunny sky',
  hint: 'Sun, rainbow, raindrop…',
  ...PANEL_L,
  panel: { x: 34, w: 596, kind: 'blob' },
  variants: set([SKY.SunPal, PASTEL.sky], [SKY.RainbowPal, PASTEL.lilac], [SKY.CloudPal, BOLD.sky], [SKY.UmbrellaPal, PASTEL.mint], [SKY.DropPal, PASTEL.pink], [SKY.StormPal, PASTEL.sun]),
  Back: ({ v }) => (
    <>
      <circle cx="752" cy="208" r="180" fill={v.a} />
      <Cloud x={590} y={10} s={0.8} />
      <Cloud x={806} y={322} s={0.95} />
      <Cloud x={-44} y={340} s={1.1} />
      <Cloud x={-50} y={-20} s={1} />
    </>
  ),
};

const lanka: CardTheme = {
  id: 'lanka',
  name: 'Sri Lanka',
  hint: 'Perahera elephant, peacock…',
  ...PANEL_R,
  panel: { x: 270, w: 590, kind: 'stitch' },
  variants: set(
    [LANKA.PeraheraElephant, ['#f2b632', '#5a2a08', '#c0392b', '#e09c16', '#b5283c']],
    [LANKA.Peacock, ['#b5283c', '#5f1220', '#b5283c', '#981f31', '#f2b632']],
    [LANKA.TukTukRed, ['#1d8f86', '#0d443f', '#1d8f86', '#167870', '#f2b632']],
    [LANKA.GalleLighthouse, ['#3b93d0', '#12405f', '#2c82bf', '#2e7fba', '#f2b632']],
    [LANKA.Leopard, ['#2f7d4f', '#173f27', '#2f8a55', '#266a42', '#f2b632']],
    [LANKA.KingCoconut, ['#7a3f9e', '#3d1c54', '#8a4fb0', '#683388', '#f2b632']],
  ),
  Back: ({ v }) => (
    <>
      {Array.from({ length: 16 }, (_, k) => (
        <path key={k} d="M0-176C24-150 24-126 0-100-24-126-24-150 0-176z" fill={v.a} transform={`translate(148 208) rotate(${k * 22.5})`} />
      ))}
      <circle cx="148" cy="208" r="118" fill={v.a} />
      <Petals c={v.b} d={v.base} />
      <Petals c={v.b} d={v.base} bottom />
    </>
  ),
};

const monsters: CardTheme = {
  id: 'monsters',
  name: 'Friendly monsters',
  hint: 'One eye, three eyes, fluffy…',
  ...PANEL_L,
  sticker: true,
  variants: set(
    [MONSTERS.MonsterOne, BOLD.violet],
    [MONSTERS.MonsterTall, BOLD.blue],
    [MONSTERS.MonsterFluff, BOLD.sun],
    [MONSTERS.MonsterBlob, BOLD.pink],
    [MONSTERS.MonsterBat, BOLD.orange],
    [MONSTERS.MonsterSquare, BOLD.mint],
  ),
  Back: ({ v }) => <Polka c={v.a} />,
};

/** In the order the picker shows them. The first twelve are what a parent sees before "Show all". */
export const CARD_THEMES: CardTheme[] = [
  friends,
  sea,
  space,
  dinos,
  magic,
  road,
  butterflies,
  jungle,
  lanka,
  fruit,
  sports,
  owls,
  farm,
  bugs,
  birds,
  snow,
  air,
  voyage,
  school,
  lab,
  sweets,
  music,
  flowers,
  sky,
  monsters,
];

/** No pictures: the label we have always printed, and what an order gets when nothing is picked. */
export const PLAIN_CARD = 'plain';

export const cardTheme = (id?: string | null) => CARD_THEMES.find((t) => t.id === id);
export const cardThemeName = (id?: string | null) => cardTheme(id)?.name ?? 'Plain';
/** Every choice, pictures first. */
export const CARD_CHOICES = [...CARD_THEMES.map(({ id, name, hint }) => ({ id, name, hint })), { id: PLAIN_CARD, name: 'Plain', hint: 'No pictures, with the school' }];
