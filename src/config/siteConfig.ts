/**
 * ─────────────────────────────────────────────────────────────
 *  SITE CONFIG — edit this file to make the site your own.
 *  Everything here is public (it ships to the browser), so never
 *  put passwords or secret keys in this file.
 * ─────────────────────────────────────────────────────────────
 */

export type CoverDesignId = 'classic' | 'playful' | 'minimal' | 'school';
export type PlasticTypeId = 'standard_clear' | 'heavy_glossy' | 'heavy_matte';

export interface CoverDesign {
  id: CoverDesignId;
  name: string;
  short: string;
  description: string;
  bestFor: string;
}

export interface PlasticType {
  id: PlasticTypeId;
  name: string;
  description: string;
}

const coverDesigns: CoverDesign[] = [
  {
    id: 'classic',
    name: 'Classic Academic',
    short: 'Geometric border & crest',
    description: 'Deep navy paper with a crisp geometric border and a crest badge above the name label.',
    bestFor: 'Senior grades',
  },
  {
    id: 'playful',
    name: 'Playful Illustrated',
    short: 'Stars & doodles',
    description: 'Bright sky paper scattered with stars, pencils and doodles that younger children love.',
    bestFor: 'Grades 1–5',
  },
  {
    id: 'minimal',
    name: 'Minimalist Modern',
    short: 'Bold accent stripe',
    description: 'Clean white paper, a bold colour stripe and large, sleek typography.',
    bestFor: 'Any grade',
  },
  {
    id: 'school',
    name: 'School-Recommended',
    short: 'Plain, brown or colour-coded',
    description: 'Plain brown or colour-coded paper exactly as your school asks. Tell us the colours per subject.',
    bestFor: 'Schools with a set rule',
  },
];

const plasticTypes: PlasticType[] = [
  { id: 'standard_clear', name: 'Standard clear', description: 'Thin, clear and tidy. Fine for most books.' },
  { id: 'heavy_glossy', name: 'Heavy-duty glossy', description: 'Thick plastic with a shiny finish. Lasts the full year.' },
  { id: 'heavy_matte', name: 'Heavy-duty matte', description: 'Thick plastic with a soft, non-glare finish.' },
];

export const siteConfig = {
  businessName: 'BookReady',
  tagline: 'School books bought, covered, labelled and delivered.',
  /** Shown in the footer. */
  serviceArea: 'Galle & suburbs',

  /** Currency shown before amounts, e.g. "LKR 4,500.00". */
  currencySymbol: 'LKR',

  /** Your WhatsApp number in international format WITHOUT "+" or spaces. */
  whatsappNumber: '94777280210',
  /** Turns local numbers like 0771234567 into 94771234567 for WhatsApp links. */
  defaultCountryCode: '94',

  supportEmail: 'rajeewa56b@gmail.com',

  /** Pre-filled delivery fee in the admin quote builder. */
  defaultDeliveryFee: 450,

  bankTransfer: {
    bankName: 'Commercial Bank',
    branch: 'Malabe',
    /** Name on the account, shown to customers paying by transfer. Leave empty to hide the line. */
    accountName: 'Rajeewa Udumalagala',
    accountNumber: '8860028500',
    referenceHint: 'Use your order code (for example ORD-2026-1042) as the payment reference.',
  },

  coverDesigns,
  plasticTypes,

  stationeryAddons: [
    'Blue/Black Pens',
    'Pencils',
    'Erasers & Sharpeners',
    'Color Pencils/Pastels',
    'Ruler & Geometry Box',
    'Glue/Scissors',
    'Lunch Box/Water Bottle',
  ],

  /** Subjects offered under "Books to label". Parents can add their own too. */
  labelSubjects: [
    'Sinhala',
    'Tamil',
    'English',
    'Mathematics',
    'Environment Studies',
    'Science',
    'Religion',
    'History',
    'Geography',
    'Civics',
    'Health & PE',
    'ICT',
    'Art',
    'Music',
    'Dancing',
  ],

  /** Suggestions in the "Type items" list. Customers can still type anything. */
  itemSuggestions: [
    'Exercise book, single rule, 80 pages',
    'Exercise book, single rule, 120 pages',
    'Exercise book, square rule, 80 pages',
    'Exercise book, square rule, 120 pages',
    'CR book, 120 pages',
    'CR book, 200 pages',
    'CR book, 300 pages',
    'Drawing book',
    'Graph book',
    'Music book',
    'Atlas',
    'English dictionary',
    'Mathematics textbook',
    'Science textbook',
    'English textbook',
    'Sinhala textbook',
    'Tamil textbook',
    'Religion textbook',
    'History textbook',
    'Geography textbook',
    'Health & PE textbook',
    'ICT textbook',
    'Mathematical instrument box',
    'Pencil box',
    'Ruler, 30 cm',
    'Crayons',
    'Water colours',
    'Glue stick',
    'Calculator',
  ],

  /** Brand suggestions for typed items. */
  brandSuggestions: ['Any brand', 'Atlas', 'Promate', 'Richard', 'Nataraj', 'Faber-Castell', 'Staedtler', 'Camlin', 'Maped', 'Deli'],

  /** Max upload size per file, in MB. Keep in sync with the bucket limit in supabase/schema.sql. */
  maxUploadMb: 5,
};
