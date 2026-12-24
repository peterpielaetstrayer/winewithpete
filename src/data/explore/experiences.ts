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
  printHint?: string; // A print control in the experience, without a separate print page.
  minutes?: number;
  spotlight?: string;
  rank: number;
};

export const experiences: readonly Experience[] = [
  {
    id: 'cabana-supper',
    title: 'The Cabana Supper',
    eyebrow: 'From the table · August 2026',
    summary: 'From beef crostini to dark chocolate brownies. Borrow the whole menu or try one recipe, like the crispy wedges with chimichurri.',
    note: 'Six dishes, eleven recipes and techniques. The one-pan potato option is an untested adaptation.',
    intents: ['cook', 'gather'],
    printHint: 'Print an individual recipe, your shopping list or your chosen menu.',
    tags: ['cabana', 'herbs', 'garlic', 'supper', 'menu', 'recipes', 'summer', 'dinner party', 'shopping list', 'prep timeline', 'timing'],
    links: [
      { format: 'interactive', label: 'See the supper menu', href: '/guides/cabana-supper', prototype: true },
      { format: 'recipe', label: 'Build-your-own beef crostini', href: '/guides/cabana-supper#crostini', keywords: ['tenderloin', 'toasted baguette', 'arugula', 'appetizer'], prototype: true },
      { format: 'recipe', label: 'Cast-iron beef tenderloin with Pete’s sous-vide notes', href: '/guides/cabana-supper#tenderloin', keywords: ['steak', 'sear', 'roast beef', 'filet', 'method'], prototype: true },
      { format: 'recipe', label: 'Cabana chimichurri', href: '/guides/cabana-supper#chimichurri', keywords: ['parsley', 'cilantro', 'herb sauce', 'shallot', 'vinegar', 'chimi'], prototype: true },
      { format: 'recipe', label: 'Green goddess', href: '/guides/cabana-supper#green-goddess', keywords: ['Greek yogurt', 'yoghurt', 'chives', 'cilantro', 'herb sauce', 'dip', 'dressing'], prototype: true },
      { format: 'recipe', label: 'Roasted garlic aioli', href: '/guides/cabana-supper#aioli', keywords: ['garlic mayo', 'mayonnaise', 'sauce', 'dip'], prototype: true },
      { format: 'recipe', label: 'Quick pickled red onions', href: '/guides/cabana-supper#pickled-onions', keywords: ['pickles', 'vinegar', 'topping'], prototype: true },
      { format: 'recipe', label: 'Coastal Fire chicken', href: '/guides/cabana-supper#coastal-fire', keywords: ['smoky', 'chiles', 'chili', 'chipotle', 'guajillo', 'ancho', 'serrano', 'honey lime', 'charcoal', 'grilled', 'cilantro', 'spicy'], prototype: true },
      { format: 'recipe', label: 'Lemon-garlic herb chicken', href: '/guides/cabana-supper#lemon-chicken', keywords: ['thyme', 'oregano', 'parsley', 'charcoal', 'grilled', 'mild'], prototype: true },
      { format: 'recipe', label: 'Crispy herb potato wedges', href: '/guides/cabana-supper#wedges', keywords: ['potatoes', 'roasted', 'sheet pan', 'one pan', 'side dish', 'smoked paprika', 'lemon', 'Yukon Gold'], prototype: true },
      { format: 'recipe', label: 'Summer romaine salad', href: '/guides/cabana-supper#salad', keywords: ['lettuce', 'cucumber', 'tomatoes', 'lemon Dijon vinaigrette', 'dressing'], prototype: true },
      { format: 'recipe', label: 'Dark chocolate fudge brownies', href: '/guides/cabana-supper#brownies', keywords: ['fudgy', 'Dutch cocoa', 'espresso', 'vanilla', 'dessert'], prototype: true },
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
    printHint: 'Open the recipe and choose “Print recipe.”',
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
    tags: ['wine', 'tasting', 'beginner', 'learn', 'notice', 'observe', 'sensory', 'reflection', 'tea', 'juice', 'tasting notes', 'nonalcoholic', 'non-alcoholic'],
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
    printHint: 'Choose “Print your score” after planning your table.',
    tags: ['table', 'gathering', 'host', 'hosting', 'dinner party', 'communal', 'hospitality', 'conversation', 'friends', 'plan', 'table score'],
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
      'dinner party', 'mushroom toast', 'pear', 'prosciutto', 'New York strip', 'duck-fat potatoes', 'broccolini', 'cheese', 'chocolate tart', 'dessert'],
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
    tags: ['Korean', 'barbecue', 'BBQ', 'dinner party', 'bowls', 'sauces', 'hosting', 'choice', 'table'],
    links: [
      { format: 'story', label: 'Read the table story', href: '/tables/seoul-bowl-table' },
    ],
    primaryHref: '/tables/seoul-bowl-table',
    status: 'public',
    rank: 6,
  },
];
