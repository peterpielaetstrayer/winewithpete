/**
 * Wine With Pete Explore · curated content manifest.
 *
 * One record per experience, with multiple ways of using it underneath.
 * Entries must have an existing, verifiable primary route in the repo.
 * Internal source PDFs, gated members-only artifacts and hypothetical work are excluded.
 */
export type Intent = 'cook' | 'taste' | 'gather' | 'read';
export type Format = 'recipe' | 'interactive' | 'print' | 'story';
export type PublicationStatus = 'public' | 'prototype';

export type ExperienceLink = {
  format: Format;
  label: string;
  href: string;
  prototype?: boolean;
  keywords?: readonly string[];
};

export type Experience = {
  id: string;
  title: string;
  eyebrow: string;
  summary: string;
  note: string;
  intents: readonly Intent[]; // Primary lane first; remaining lanes are meaningful related uses.
  tags: readonly string[];
  links: readonly ExperienceLink[];
  primaryHref: string;
  status: PublicationStatus;
  previewLabel?: string;
  minutes?: number;
  spotlight?: string;
  rank: number;
};

export const experiences: readonly Experience[] = [
  {
    id: 'cabana-supper',
    title: 'The Cabana Supper',
    eyebrow: 'From the table · August 2026',
    summary: 'Borrow an August menu or make just the crispy herb potato wedges with a bowl of hand-chopped chimichurri.',
    note: 'Six dishes and two working recipes. The one-pan option is an untested adaptation.',
    intents: ['cook'],
    tags: ['cabana', 'herbs', 'garlic', 'supper', 'menu'],
    links: [
      { format: 'interactive', label: 'See the supper menu', href: '/guides/cabana-supper', prototype: true },
      { format: 'recipe', label: 'Crispy herb potato wedges', href: '/guides/cabana-supper#wedges', keywords: ['potatoes', 'roast', 'sheet pan', 'one pan', 'side dish', 'paprika', 'lemon'], prototype: true },
      { format: 'recipe', label: 'Cabana chimichurri', href: '/guides/cabana-supper#chimichurri', keywords: ['parsley', 'cilantro', 'sauce', 'shallot', 'vinegar'], prototype: true },
    ],
    primaryHref: '/guides/cabana-supper',
    status: 'prototype',
    previewLabel: 'Kitchen preview · Repeat cook pending',
    rank: 8,
  },
  {
    id: 'better-taco-night',
    title: 'The Better Taco Night',
    eyebrow: 'Cravings, Rebuilt · No. 01',
    summary: 'Build a silky bean-and-cheese burrito, from shopping list to the shared table.',
    note: 'Kitchen-test draft. Recipe and photography are not yet final.',
    intents: ['cook', 'gather'],
    tags: ['burrito', 'bean', 'cheese', 'taco night', 'weeknight', 'comfort food', 'quick'],
    links: [
      { format: 'interactive', label: 'Cook with the guide', href: '/guides/better-taco-night', prototype: true },
      { format: 'print', label: 'Printable recipe', href: '/guides/better-taco-night/print', prototype: true },
    ],
    primaryHref: '/guides/better-taco-night',
    status: 'prototype',
    previewLabel: 'Kitchen-test preview · Not a final recipe',
    minutes: 35,
    spotlight: '01',
    rank: 7,
  },
  {
    id: 'chipotle-lime-fire-wings',
    title: 'Chipotle Lime Fire Wings',
    eyebrow: 'Field recipe · From the fire',
    summary: 'Smoke, lime, chipotle and cilantro. A recipe built for summer tables and eating with your hands.',
    note: 'Existing public field recipe.',
    intents: ['cook', 'gather'],
    tags: ['wings', 'fire', 'grill', 'chicken', 'outdoors', 'summer', 'chipotle'],
    links: [
      { format: 'recipe', label: 'Cook the recipe', href: '/recipes/chipotle-lime-fire-wings' },
    ],
    primaryHref: '/recipes/chipotle-lime-fire-wings',
    status: 'public',
    rank: 2,
  },
  {
    id: 'learn-to-notice-wine',
    title: 'Learn to Notice Wine',
    eyebrow: 'A field lesson · Taste / No. 01',
    summary: 'Start with one drink, five gentle steps, and a tasting note in your own words—without wine expertise.',
    note: 'A self-guided tasting lesson to notice, describe, revisit, and share what is in your glass.',
    intents: ['taste'],
    tags: ['wine', 'tasting', 'beginner', 'learn', 'notice', 'observe', 'sensory', 'reflection', 'nonalcoholic'],
    links: [
      { format: 'interactive', label: 'Try the tasting lesson', href: '/guides/learn-to-notice-wine' },
      { format: 'print', label: 'Blank tasting card', href: '/guides/learn-to-notice-wine/print' },
    ],
    primaryHref: '/guides/learn-to-notice-wine',
    status: 'public',
    minutes: 12,
    spotlight: 'TASTE',
    rank: 3,
  },
  {
    id: 'set-a-table',
    title: 'Set a Table Worth Staying At',
    eyebrow: 'A gathering field experience · No. 01',
    summary: 'Start with an evening you remember. Shape a gathering of your own, then take a simple Table Score into the real world.',
    note: 'A free, self-guided host experience. Your draft stays in your browser and can be downloaded or printed.',
    intents: ['gather'],
    tags: ['table', 'gathering', 'host', 'hosting', 'dinner', 'communal', 'hospitality', 'conversation', 'friends', 'plan', 'table score'],
    links: [
      { format: 'interactive', label: 'Design your gathering', href: '/guides/set-a-table' },
    ],
    primaryHref: '/guides/set-a-table',
    status: 'public',
    minutes: 15,
    spotlight: 'GATHER',
    rank: 4,
  },
  {
    id: 'giscours-vertical',
    title: 'Château Giscours Vertical',
    eyebrow: 'Table archive · May 2026',
    summary: 'Four vintages, one table, and an evening designed to make room for shared observation.',
    note: 'A look back at the dinner, with photos and selections from the menu.',
    intents: ['taste', 'gather', 'read'],
    tags: ['wine', 'vertical', 'tasting', 'red wine', 'Bordeaux', 'Margaux', '2015', '2016', '2017', '2018',
      'mushroom toast', 'pear', 'prosciutto', 'New York strip', 'duck-fat potatoes', 'broccolini', 'cheese', 'chocolate tart', 'dessert'],
    links: [
      { format: 'story', label: 'Read the table story', href: '/tables/chateau-giscours-vertical' },
    ],
    primaryHref: '/tables/chateau-giscours-vertical',
    status: 'public',
    spotlight: '2015—18',
    rank: 5,
  },
  {
    id: 'seoul-bowl-table',
    title: 'The Seoul Bowl Table',
    eyebrow: 'Table archive · June 2026',
    summary: 'Korean barbecue bowls, four sauces, and what happened when everyone helped build the meal.',
    note: 'Historical table story. There is no standalone cooking guide for this dinner yet.',
    intents: ['gather', 'read'],
    tags: ['Korean', 'barbecue', 'BBQ', 'bowls', 'sauces', 'hosting', 'choice', 'table'],
    links: [
      { format: 'story', label: 'Read the table story', href: '/tables/seoul-bowl-table' },
    ],
    primaryHref: '/tables/seoul-bowl-table',
    status: 'public',
    rank: 6,
  },
];
