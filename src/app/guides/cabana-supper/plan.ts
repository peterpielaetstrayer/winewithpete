// The Cabana Supper v4, pp. 3–11. One batch per dish, even when two dishes
// call for the same component. The half-batch option belongs to the wedges.
const menu = [
  'crostini', 'tenderloin', 'chimichurri', 'green-goddess', 'aioli', 'pickled-onions',
  'coastal-fire', 'lemon-chicken', 'wedges', 'salad', 'brownies',
];

type Item = { name: string; detail: string; group: string };
type Phase = { title: string; steps: string[] };
type Part = string | false;

const join = (...parts: Part[]) => parts.filter(Boolean).join(' · ');

// All measured totals below are exact multiples of an eighth.
function quantity(n: number) {
  const fractions = ['', '⅛', '¼', '⅜', '½', '⅝', '¾', '⅞'];
  return (Math.floor(n) || '') + fractions[(n % 1) * 8];
}

function oil(tbsp: number) {
  if (tbsp < 8) return quantity(tbsp) + ' tbsp';
  const cups = Math.floor(tbsp / 4) / 4;
  return quantity(cups) + (cups > 1 ? ' cups' : ' cup') +
    (tbsp % 4 ? ' + ' + quantity(tbsp % 4) + ' tbsp' : '');
}

export function makePlan(ids: string[], half: boolean): {
  items: Item[]; phases: Phase[]; included: string[];
} {
  const chosen = new Set(ids);
  const crostini = chosen.has('crostini');
  const salad = chosen.has('salad');
  if (crostini) {
    chosen.add('tenderloin').add('chimichurri').add('aioli');
  }
  if (crostini || salad) chosen.add('pickled-onions');
  const included = menu.filter(id => chosen.has(id));
  const items: Item[] = [];
  const phases: Phase[] = [];
  if (!included.length) return { items, phases, included };

  const beef = chosen.has('tenderloin');
  const chimi = chosen.has('chimichurri');
  const green = chosen.has('green-goddess');
  const aioli = chosen.has('aioli');
  const onions = chosen.has('pickled-onions');
  const fire = chosen.has('coastal-fire');
  const lemon = chosen.has('lemon-chicken');
  const chicken = fire || lemon;
  const wedges = chosen.has('wedges');
  const brownies = chosen.has('brownies');
  const group = (label: string) => (name: string, ...parts: Part[]) => {
    const detail = join(...parts);
    if (detail) items.push({ name, detail, group: label });
  };

  const butcher = group('Meat & bread');
  butcher('Center-cut beef tenderloin', crostini ? '2 lb for the crostini' : beef && '2–4 lb');
  butcher('Chicken tenderloins', fire && lemon ? '4 lb total · 2 lb per marinade'
    : chicken && `2 lb for ${fire ? 'Coastal Fire' : 'lemon-garlic'}`);
  butcher('Baguettes', crostini && '2 for the crostini');

  const produce = group('Produce');
  produce('Yukon Gold or yellow potatoes', wedges && (half ? '1½ lb' : '3 lb'));
  produce('Baby arugula', crostini && 'For the crostini');
  produce('Romaine hearts', salad && '3');
  produce('English cucumber', salad && '1');
  produce('Cherry or grape tomatoes', salad && '1 pint');
  produce('Red onions', onions && '2 medium for pickling');
  produce('Shallot', chimi && '½ large');
  const cloves = (chimi ? 5 : 0) + (green ? 1 : 0) + (fire ? 2 : 0) + (lemon ? 3 : 0) + (salad ? 1 : 0);
  const garlic = join(chimi && '5 for chimichurri', green && '1 small for green goddess',
    fire && '2–3 for Coastal Fire', lemon && '3 for lemon-garlic', salad && '1 small for dressing');
  produce('Garlic', aioli && '2 whole heads for aioli',
    cloves > 0 && `${cloves}${fire ? '–' + (cloves + 1) : ''} ${cloves === 1 ? 'clove' : 'cloves'} (${garlic})`);
  produce('Serranos', fire && '1, or up to 3 for more heat');
  produce('Limes', fire && '2–3 · zest 2 first, juice 1–2 for the marinade and 1 for the finish');
  produce('Lemons', green && '1 for green goddess (juice and half the zest)',
    lemon && '1 large for chicken (zest and juice)',
    wedges && (half ? 'Zest of ½ for wedges' : 'Zest of 1 for wedges'),
    aioli && '2 tbsp juice for aioli', salad && '¼ cup juice for dressing');
  // Keep the mixed-herb volumes together. Each mix is ½ cup in total.
  produce('Italian parsley', chimi && '2 packed cups for chimichurri', lemon && '⅓ cup + 2 tbsp for lemon-garlic',
    green && 'For green goddess', salad && 'For salad', wedges && 'Optional for wedges');
  produce('Cilantro', chimi && '1 packed cup for chimichurri', fire && '⅓ cup + 3 tbsp for Coastal Fire',
    green && 'A little for green goddess');
  produce('Chives', green && '½ cup combined with parsley and a little cilantro for green goddess',
    salad && '½ cup combined with parsley for salad');

  const chilled = group('Dairy & eggs');
  chilled('Plain Greek yogurt', green && '1 cup, thick');
  chilled('Unsalted butter', brownies && '226 g (1 cup)');
  chilled('Large eggs', brownies && '4');
  chilled('Vanilla gelato', brownies && 'Optional, to serve with the brownies');

  const pantry = group('Pantry');
  pantry('Mayonnaise', green && aioli && '1¾ cups total', green && '½ cup for green goddess', aioli && '1¼ cups for aioli');
  pantry('Dijon mustard', green && '1 tsp for green goddess', aioli && '½ tsp for aioli', salad && '1 tbsp for dressing');
  pantry('Red wine vinegar', chimi && onions && '1½ cups total', chimi && '½ cup for chimichurri', onions && '1 cup for onions');
  pantry('Neutral high-heat oil', beef && 'For searing the beef');
  // Count olive oil for Coastal Fire unless the cook substitutes avocado oil.
  const tbsp = (chimi ? 12 : 0) + (aioli ? 1 : 0) + (fire ? 1.5 : 0) +
    (lemon ? 3.5 : 0) + (wedges ? (half ? 2 : 4) : 0) + (salad ? 6 : 0);
  const uses = [
    chimi && '¾ cup chimichurri', aioli && '1 tbsp aioli', fire && '1½ tbsp Coastal Fire (or avocado oil)',
    lemon && '2½ + 1 tbsp lemon-garlic', wedges && (half ? '2 tbsp wedges' : '¼ cup wedges'), salad && '6 tbsp dressing',
  ].filter(Boolean);
  pantry('Extra-virgin olive oil', uses.length > 1 && oil(tbsp) + ' total',
    uses.join(' · '), crostini && 'Extra to brush bread');
  pantry('Honey', fire && '2 tbsp for the lime finish', salad && '2 tsp for dressing');
  pantry('Granulated cane sugar', brownies && '350 g for brownies', onions && '2 tbsp for onions (or use honey)');
  pantry('Kosher salt', beef && 'Season beef', crostini && 'A touch for bread',
    chimi && '1½ tsp chimichurri', green && '½ tsp green goddess', aioli && '½ tsp aioli',
    onions && '2½–3 tsp onions', chicken && '1½ tsp + a pinch per chicken recipe',
    wedges && (half ? '1 tsp wedges, plus extra for boiling and finishing' : '2 tsp wedges, plus extra for boiling and finishing'),
    salad && '¾ tsp dressing', brownies && '1 tsp brownies');
  pantry('Flaky salt', crostini && 'To finish crostini');
  pantry('Black pepper', beef && 'Season beef', chimi && '½ tsp chimichurri',
    green && 'Green goddess to taste', aioli && 'Aioli to taste', lemon && '1 tsp + extra for lemon-garlic',
    wedges && (half ? '⅜ tsp wedges' : '¾ tsp wedges'), salad && 'To taste in dressing');
  pantry('Red pepper flakes', chimi && '1 tsp');
  pantry('Dried chiles', fire && '1 each of chipotle, guajillo and ancho');
  pantry('Dried thyme', lemon && '½ tsp');
  pantry('Dried oregano', lemon && '1 tsp for lemon-garlic', wedges && (half ? '½ tsp for wedges' : '1 tsp for wedges'));
  pantry('Smoked paprika', wedges && (half ? '½ tsp' : '1 tsp'));
  pantry('Garlic powder', wedges && (half ? '½ tsp' : '1 tsp'));

  const baking = group('Baking');
  baking('Dark chocolate', brownies && '170 g (6 oz), 60–70% cacao');
  baking('All-purpose flour', brownies && '120 g (1 cup)');
  baking('Dutch-process cocoa', brownies && '60 g (½ cup + 2 tbsp)');
  baking('Vanilla extract', brownies && '2 tsp');
  baking('Espresso powder', brownies && '1 tsp, optional');

  const kit = group('Check your kitchen');
  kit('Food thermometer', (beef || chicken) && 'For checking the thickest part of the meat');
  kit('Ovenproof cast-iron skillet', beef && 'To sear the tenderloin');
  kit('Kitchen twine', beef && 'If the roast is uneven');
  kit('Charcoal grill and fuel', chicken && 'For direct and indirect heat');
  kit('Blender', (green || fire) && 'For blending the herbs or chiles');
  kit('Foil', aioli && 'For roasting garlic');
  kit('Sheet pans', wedges && (half ? '1 roomy pan' : '2 roomy pans'));
  kit('9 × 13 inch pan and parchment', brownies && 'For the brownies');

  function phase(title: string, ...steps: Part[]) {
    const active = steps.filter((step): step is string => Boolean(step));
    if (active.length) phases.push({ title, steps: active });
  }
  phase('Get ahead',
    brownies && 'Bake the brownies first at 350°F. Check at 30 minutes. Cool completely before slicing.',
    aioli && 'Roast the garlic at 400°F for 40–50 minutes. Cool it, mix the aioli and refrigerate.',
    onions && (crostini && salad
      ? 'Pickle the onions and chill for about an hour or overnight. Split one batch between crostini and salad.'
      : 'Pickle the onions and chill for about an hour or overnight.'),
    chimi && 'Chop the chimichurri by hand. Refrigerate overnight if you can.',
    green && 'Blend the green goddess and chill until serving.',
    chicken && 'Season the chicken and refrigerate up to overnight. Use zest now and save the juice.',
    fire && 'Add the lime juice to Coastal Fire 2–4 hours before grilling. Keep refrigerated.');
  phase('Before service',
    salad && 'Dry the romaine. Chill greens, wet vegetables, pickled onions and dressing separately.',
    crostini && 'Toast the oiled bread at 400–425°F and let it cool.',
    chicken && 'Mix a fresh finish in a clean bowl for each chicken recipe. Keep it cold and away from raw meat.');
  phase(chicken ? (beef || wedges ? 'Oven and grill' : 'At the grill') : 'In the kitchen',
    beef && 'Sear the beef in cast iron. Roast at 425°F until a thermometer reads at least 145°F in the thickest part of each piece. Rest at least 3 minutes before slicing.',
    crostini && 'Stir the chimichurri. Set out beef, toast, arugula, sauces, pickled onion and flaky salt. Let everyone build their own.',
    wedges && (beef ? 'After the beef, heat' : 'Heat') +
      ' the oven to 450°F. Parboil the wedges for 7–10 minutes. Drain, rough up the edges and roast for 35–45 minutes.',
    chicken && 'Discard used marinade. Grill the chicken over charcoal. Check each piece with a thermometer for at least 165°F in the thickest part. Use clean tongs and a clean platter.');
  phase('Bring it to the table',
    chicken && `Spoon ${fire && lemon ? 'each fresh finish over its own batch' : fire ? 'the honey-lime finish over Coastal Fire' : 'the lemon finish over the chicken'} just before serving.`,
    wedges && 'Finish the hot wedges with lemon zest, salt to taste and optional parsley.',
    salad && 'Toss the salad with pickled onion and a little dressing. Taste before adding more.',
    chimi && !crostini && 'Stir the chimichurri just before passing it around.',
    brownies && 'Cut the cooled brownies and pass the plate.');
  return { items, phases, included };
}
