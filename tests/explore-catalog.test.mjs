import assert from 'node:assert/strict';
import test from 'node:test';

import { experiences } from '../src/data/explore/experiences.ts';
import { PAGE_SIZE, matchingRecipes, normalizeSearch, selectDestination, queryExperiences, validateCatalog, visiblePage } from '../src/lib/explore/catalog.ts';

test('catalog has unique verified destinations and one entry per experience', () => {
  assert.deepEqual(validateCatalog(experiences), []);
  assert.equal(experiences.length, 7);
  const wineLesson = experiences.find(item => item.id === 'learn-to-notice-wine');
  assert.equal(wineLesson?.status, 'public');
  assert.ok(wineLesson?.links.every(link => !link.prototype));
  assert.equal(wineLesson?.previewLabel, undefined);
  const tableExperience = experiences.find(item => item.id === 'set-a-table');
  assert.equal(tableExperience?.status, 'public');
  assert.equal(tableExperience?.primaryHref, '/guides/set-a-table');
  assert.deepEqual(experiences.find(item => item.id === 'giscours-vertical')?.links, [
    { format: 'story', label: 'Read the table story', href: '/tables/chateau-giscours-vertical' },
  ]);
});

test('accent-agnostic title and flexible keyword search work', () => {
  assert.equal(normalizeSearch(' Château  Giscours '), 'chateau giscours');
  assert.deepEqual(queryExperiences(experiences, { term: 'chateau' }).map(item => item.id), ['giscours-vertical']);
  assert.deepEqual(queryExperiences(experiences, { term: 'red  wine' }).map(item => item.id), ['giscours-vertical']);
  assert.deepEqual(queryExperiences(experiences, { term: 'chipotle wings' }).map(item => item.id), ['chipotle-lime-fire-wings']);
  assert.deepEqual(queryExperiences(experiences, { term: 'notice wine' }).map(item => item.id), ['learn-to-notice-wine']);
  assert.deepEqual(queryExperiences(experiences, { term: 'table score' }).map(item => item.id), ['set-a-table']);
  assert.deepEqual(queryExperiences(experiences, { term: 'chocolate tart' }).map(item => item.id), ['giscours-vertical']);
  assert.deepEqual(queryExperiences(experiences, { term: 'Korean BBQ' }).map(item => item.id), ['seoul-bowl-table']);
  assert.deepEqual(queryExperiences(experiences, { term: 'alien moon' }), []);
});

test('the curated collection leads with published work and keeps the test kitchen accessible', () => {
  const results = queryExperiences(experiences);
  assert.deepEqual(results.slice(-2).map(item => item.id), ['better-taco-night', 'cabana-supper']);
  assert.ok(results.slice(0, -2).every(item => item.status === 'public'));
});

test('task intentions and delivery formats intersect without duplicating entries', () => {
  assert.deepEqual(queryExperiences(experiences, { intent: 'taste' }).map(item => item.id), ['learn-to-notice-wine', 'giscours-vertical']);
  assert.deepEqual(queryExperiences(experiences, { intent: 'read' }).map(item => item.id), ['giscours-vertical', 'seoul-bowl-table']);
  assert.deepEqual(queryExperiences(experiences, { format: 'print' }).map(item => item.id), ['chipotle-lime-fire-wings', 'learn-to-notice-wine', 'set-a-table', 'better-taco-night', 'cabana-supper']);
  assert.deepEqual(queryExperiences(experiences, { intent: 'gather' }).map(item => item.id), [
    'set-a-table', 'seoul-bowl-table', 'chipotle-lime-fire-wings', 'giscours-vertical', 'better-taco-night', 'cabana-supper',
  ]);
  assert.deepEqual(queryExperiences(experiences, { intent: 'gather', format: 'interactive' }).map(item => item.id), ['set-a-table', 'better-taco-night', 'cabana-supper']);
  assert.deepEqual(queryExperiences(experiences, { intent: 'gather', order: 'az' }).map(item => item.id), [
    'giscours-vertical', 'chipotle-lime-fire-wings', 'set-a-table', 'better-taco-night', 'cabana-supper', 'seoul-bowl-table',
  ]);
  assert.deepEqual(queryExperiences(experiences, { intent: 'read', format: 'recipe' }), []);
});

test('A-Z order and pagination preserve predictable browse behavior', () => {
  assert.deepEqual(queryExperiences(experiences, { order: 'az' }).map(item => item.title), [
    'Château Giscours Vertical', 'Chipotle Lime Fire Wings', 'Learn to Notice Wine', 'Set a Table Worth Staying At', 'The Better Taco Night', 'The Cabana Supper', 'The Seoul Bowl Table',
  ]);
  assert.equal(PAGE_SIZE, 12);
  assert.equal(visiblePage(experiences, 1).length, 7);
});

test('500 generated test records remain filterable, paginated and unique', () => {
  const exemplar = experiences[0];
  const synthetic = Array.from({ length: 500 }, (_, i) => ({
    ...exemplar,
    id: 'simulation-' + String(i).padStart(3, '0'),
    title: 'Simulated Dinner ' + String(i).padStart(3, '0'),
    primaryHref: '/simulation/dinner-' + i,
    links: [{ format: 'interactive', label: 'Test companion', href: '/simulation/dinner-' + i }],
    rank: i,
    tags: ['simulation', i % 2 === 0 ? 'summer' : 'winter'],
    intents: [i % 2 === 0 ? 'cook' : 'read'],
  }));
  assert.deepEqual(validateCatalog(synthetic), []);
  assert.equal(queryExperiences(synthetic, { intent: 'cook' }).length, 250);
  assert.equal(queryExperiences(synthetic, { term: 'winter' }).length, 250);
  const all = queryExperiences(synthetic, { intent: 'all', format: 'all' });
  assert.equal(visiblePage(all, 1).length, 12);
  assert.equal(visiblePage(all, 2).length, 24);
  assert.equal(visiblePage(all, 42).length, 500);
  assert.equal(new Set(all.map(item => item.id)).size, 500);
});

test('integrity checks identify duplicate IDs, paths and unsupported sources', () => {
  const original = experiences[0];
  const issues = validateCatalog([{ ...original, primaryHref: 'https://private.example' }, original, original]);
  assert.ok(issues.some(issue => issue.includes('Nonlocal primary destination')));
  assert.ok(issues.some(issue => issue.includes('Duplicate experience id')));
});

test('Cabana is one kitchen preview with direct links for all eleven recipes', () => {
  for (const term of ['potato wedges', 'potatoes', 'chimichurri', 'cabana', 'sheet pan']) {
    const results = queryExperiences(experiences, { term, intent: 'cook', format: 'recipe' });
    assert.deepEqual(results.map(item => item.id), ['cabana-supper']);
    assert.equal(results[0].status, 'prototype');
    assert.deepEqual(results[0].links.map(link => link.href), [
      '/guides/cabana-supper', '/guides/cabana-supper#crostini', '/guides/cabana-supper#tenderloin',
      '/guides/cabana-supper#chimichurri', '/guides/cabana-supper#green-goddess', '/guides/cabana-supper#aioli',
      '/guides/cabana-supper#pickled-onions', '/guides/cabana-supper#coastal-fire', '/guides/cabana-supper#lemon-chicken',
      '/guides/cabana-supper#wedges', '/guides/cabana-supper#salad', '/guides/cabana-supper#brownies',
    ]);
  }
});

test('recipe names, kitchen terms and spelling variants land on the right section', () => {
  const supper = experiences.find(item => item.id === 'cabana-supper');
  const recipes = supper.links.filter(link => link.format === 'recipe');
  const cases = [
    ...recipes.map(link => [link.label, link.href.split('#')[1]]),
    ['beef tenderloin crostini', 'crostini'], ['toasted baguette', 'crostini'],
    ['sous-vide + cast-iron method', 'tenderloin'], ['beef tenderloin', 'tenderloin'],
    ['cilantro sauce', 'chimichurri'], ['Greek yogurt dressing', 'green-goddess'],
    ['green goddess sauce', 'green-goddess'], ['roasted-garlic aïoli', 'aioli'],
    ['garlic mayo', 'aioli'], ['pickled onion', 'pickled-onions'], ['red onions', 'pickled-onions'],
    ['smoky chipotle chicken', 'coastal-fire'], ['honey-lime chicken', 'coastal-fire'],
    ['lemon garlic chicken', 'lemon-chicken'], ['herb chicken', 'lemon-chicken'],
    ['Cabana potatoes', 'wedges'], ['one-pan wedges', 'wedges'],
    ['lemon-Dijon vinaigrette', 'salad'], ['romaine', 'salad'],
    ['dark chocolate brownies', 'brownies'], ['fudgy brownie', 'brownies'], ['espresso', 'brownies'],
  ];
  for (const [term, fragment] of cases) {
    const result = queryExperiences(experiences, { term, format: 'recipe', intent: 'cook' });
    assert.deepEqual(result.map(item => item.id), ['cabana-supper'], term);
    for (const format of ['recipe', 'all']) {
      assert.equal(selectDestination(supper, format, term).href, supper.primaryHref + '#' + fragment, term);
    }
  }
});

test('shared ingredients show related dishes and preserve earlier search results', () => {
  const supper = experiences.find(item => item.id === 'cabana-supper');
  const fragments = term => matchingRecipes(supper, term).map(link => link.href.split('#')[1]);
  assert.deepEqual(fragments('sauce'), ['chimichurri', 'green-goddess', 'aioli']);
  assert.deepEqual(fragments('cilantro'), ['chimichurri', 'green-goddess', 'coastal-fire']);
  assert.deepEqual(fragments('chicken'), ['coastal-fire', 'lemon-chicken']);
  assert.deepEqual(fragments('Cabana supper'), []);
  assert.deepEqual(fragments('potatoes sauce'), []);
  assert.deepEqual(fragments('cilantro chicken'), ['coastal-fire']);
  const ids = term => queryExperiences(experiences, { term }).map(item => item.id);
  assert.deepEqual(ids('Korean BBQ'), ['seoul-bowl-table']);
  assert.deepEqual(ids('chipotle-lime wings'), ['chipotle-lime-fire-wings']);
  assert.deepEqual(ids('red wine tasting'), ['giscours-vertical']);
  assert.deepEqual(ids('potatoes'), ['giscours-vertical', 'cabana-supper']);
  assert.deepEqual(ids('cilantro'), ['chipotle-lime-fire-wings', 'cabana-supper']);
});

test('specific ingredients select the matching recipe, while the whole menu stays available', () => {
  for (const [term, fragment] of [
    ['sauce', '#chimichurri'], ['cilantro', '#chimichurri'], ['vinegar', '#chimichurri'],
    ['sheet pan', '#wedges'], ['potatoes', '#wedges'], ['cabana', ''], ['potatoes sauce', ''],
  ]) {
    const meal = queryExperiences(experiences, { term }).find(item => item.id === 'cabana-supper');
    assert.ok(meal, term);
    assert.equal(selectDestination(meal, 'all', term).href, '/guides/cabana-supper' + fragment);
    assert.equal(selectDestination(meal, 'interactive', term).href, meal.primaryHref);
    if (fragment) assert.equal(selectDestination(meal, 'recipe', term).href, meal.primaryHref + fragment);
  }
});

test('reader words find the tasting lesson and the free host planner', () => {
  const ids = term => queryExperiences(experiences, { term }).map(item => item.id);
  for (const term of ['tea', 'Tea?', 'juice', 'tasting notes', 'non-alcoholic', 'nonalcoholic', 'tea / juice']) {
    assert.deepEqual(ids(term), ['learn-to-notice-wine'], term);
  }
  assert.equal(ids('dinner party')[0], 'set-a-table');
  assert.equal(ids('chipotle-lime')[0], 'chipotle-lime-fire-wings');
  assert.deepEqual(ids('Chateau Giscours'), ['giscours-vertical']);
  assert.deepEqual(ids('Korean BBQ'), ['seoul-bowl-table']);
  assert.deepEqual(ids('printable'), queryExperiences(experiences, { format: 'print' }).map(item => item.id));
  assert.deepEqual(queryExperiences(experiences, { intent: 'read', format: 'print' }), []);
});

test('Cabana planning and printing searches keep each recipe in context', () => {
  const supper = experiences.find(item => item.id === 'cabana-supper');
  for (const term of ['shopping list', 'prep timeline', 'timing', 'dinner party']) {
    assert.ok(queryExperiences(experiences, { term, intent: 'gather' }).includes(supper), term);
  }
  assert.deepEqual(matchingRecipes(supper, 'tea'), []);
  assert.equal(selectDestination(supper, 'print', 'brownies').href, supper.primaryHref + '#brownies');
  assert.equal(selectDestination(supper, 'print', 'shopping list').href, supper.primaryHref);
  assert.match(selectDestination(supper, 'recipe', 'tenderloin').label, /Cast-iron.*sous-vide notes/);
});
