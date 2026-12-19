/**
 * Name card templates. Adding one is a single entry here: its colours, its characters and a backdrop.
 * The text, sizes and printing are shared by all of them (NameCard.tsx).
 *
 * Every card is drawn on a 900 × 400 grid: 10 units = 1 mm of the printed 90 × 40 mm card.
 */
import type { ComponentType, ReactNode } from 'react';
import { FRIENDS, Flower, SEA, SPACE, Star, Twinkle } from './art';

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
  /** White writing panel, for coloured cards. */
  panel?: { x: number; w: number };
  /** Where the text sits. */
  text: { x: number; w: number };
  /** Where the character stands: top left corner and scale of its 240 × 300 box. */
  art: { x: number; y: number; s: number };
  /** Drawn under the panel, the text and the character. `i` is the card's number, for small variations. */
  Back: (p: { v: CardVariant; i: number }) => ReactNode;
  /** Drawn over the panel, under the character. */
  Front?: (p: { v: CardVariant; i: number }) => ReactNode;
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

export const CARD_THEMES: CardTheme[] = [friends, sea, space];

/** No pictures: the label we have always printed, and what an order gets when nothing is picked. */
export const PLAIN_CARD = 'plain';

export const cardTheme = (id?: string | null) => CARD_THEMES.find((t) => t.id === id);
export const cardThemeName = (id?: string | null) => cardTheme(id)?.name ?? 'Plain';
/** Every choice, pictures first. */
export const CARD_CHOICES = [...CARD_THEMES.map(({ id, name, hint }) => ({ id, name, hint })), { id: PLAIN_CARD, name: 'Plain', hint: 'No pictures, with the school' }];
