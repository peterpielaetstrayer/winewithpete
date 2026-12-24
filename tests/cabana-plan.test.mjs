import assert from 'node:assert/strict';
import test from 'node:test';
import { makePlan } from '../src/app/guides/cabana-supper/plan.ts';

import { recipes } from '../src/app/guides/cabana-supper/recipes.ts';
import { experiences } from '../src/data/explore/experiences.ts';

const menu = [
  'crostini', 'tenderloin', 'chimichurri', 'green-goddess', 'aioli', 'pickled-onions',
  'coastal-fire', 'lemon-chicken', 'wedges', 'salad', 'brownies',
];
test('every Explore recipe opens a complete Cabana card and all companion links resolve', () => {
  const links = experiences.find(e => e.id === 'cabana-supper').links.filter(link => link.format === 'recipe');
  assert.deepEqual(links.map(link => link.href), menu.map(id => '/guides/cabana-supper#' + id));
  assert.deepEqual(recipes.map(r => r.id), menu);
  assert.deepEqual(recipes.map(r => r.page), [3, 4, 5, 5, 6, 6, 7, 8, 9, 10, 11]);
  for (const recipe of recipes) {
    assert.ok(recipe.ingredients.length && recipe.steps.length && recipe.yieldText && recipe.tip, recipe.id);
    assert.ok(recipe.related.every(other => other !== recipe.id && menu.includes(other)), recipe.id);
    assert.doesNotMatch(recipe.steps.join(' '), /134°F/);
  }
});

const details = plan => Object.fromEntries(plan.items.map(({ name, detail }) => [name, detail]));
const steps = plan => plan.phases.flatMap(phase => phase.steps).join(' ');

test('empty selections stay empty and every menu selection is deterministic', () => {
  assert.deepEqual(makePlan(['missing'], true), { items: [], phases: [], included: [] });
  for (let mask = 0; mask < 2 ** menu.length; mask++) {
    const ids = menu.filter((_, i) => mask & (1 << i));
    const plan = makePlan(ids, false);
    const expected = new Set(ids);
    if (expected.has('crostini')) {
      expected.add('tenderloin').add('chimichurri').add('aioli').add('pickled-onions');
    }
    if (expected.has('salad')) expected.add('pickled-onions');
    assert.deepEqual(plan.included, menu.filter(id => expected.has(id)));
    assert.equal(Object.keys(details(plan)).length, plan.items.length);
    assert.ok(plan.items.every(i => i.name && i.group && i.detail && !/false|undefined|NaN/.test(i.detail)));
    assert.ok(plan.phases.every(phase => phase.title && phase.steps.length > 0));
    assert.equal(Boolean(plan.phases.length && plan.items.length), Boolean(mask));
    assert.deepEqual(makePlan([...ids, ...ids].reverse(), false), plan);
    if (!ids.includes('wedges')) assert.deepEqual(makePlan(ids, true), plan);
  }
});

test('crostini and salad use one batch of onions, one roast and one batch of each required sauce', () => {
  const plan = makePlan(['crostini', 'salad'], false);
  const list = details(plan);
  assert.deepEqual(plan.included, ['crostini', 'tenderloin', 'chimichurri', 'aioli', 'pickled-onions', 'salad']);
  assert.match(list['Center-cut beef tenderloin'], /^2 lb/);
  assert.match(list['Red onions'], /^2 medium/);
  assert.match(list['Red wine vinegar'], /^1½ cups total/);
  assert.match(list.Garlic, /2 whole heads.*6 cloves/);
  assert.match(list['Extra-virgin olive oil'], /^1 cup \+ 3 tbsp total.*Extra to brush/);
  assert.match(steps(plan), /Split one batch/);
  assert.match(details(makePlan(['tenderloin'], false))['Center-cut beef tenderloin'], /^2–4 lb/);
  assert.deepEqual(makePlan(['salad'], false).included, ['pickled-onions', 'salad']);
});

test('only the wedges change when the cook selects a half batch', () => {
  const full = details(makePlan(menu, false));
  const half = details(makePlan(menu, true));
  assert.deepEqual(Object.keys(full).filter(name => half[name] !== full[name]), [
    'Yukon Gold or yellow potatoes', 'Lemons', 'Extra-virgin olive oil', 'Kosher salt', 'Black pepper',
    'Dried oregano', 'Smoked paprika', 'Garlic powder', 'Sheet pans',
  ]);
  assert.equal(half['Yukon Gold or yellow potatoes'], '1½ lb');
  assert.match(half['Black pepper'], /⅜ tsp wedges/);
  assert.match(half['Dried oregano'], /1 tsp for lemon-garlic.*½ tsp for wedges/);
  assert.match(full['Extra-virgin olive oil'], /^1¾ cups total/);
  assert.match(half['Extra-virgin olive oil'], /^1½ cups \+ 2 tbsp total/);
  assert.match(half.Mayonnaise, /^1¾ cups total/);
  assert.match(half.Garlic, /2 whole heads.*12–13 cloves/);
});

test('chicken marinades and serving finishes stay distinct from one another and from raw meat', () => {
  const coastal = makePlan(['coastal-fire'], false);
  const lemon = makePlan(['lemon-chicken'], false);
  for (const plan of [coastal, lemon]) {
    assert.match(details(plan)['Chicken tenderloins'], /^2 lb/);
    assert.match(steps(plan), /away from raw meat.*165°F.*clean tongs/);
  }
  assert.match(steps(coastal), /2–4 hours.*honey-lime/);
  assert.doesNotMatch(steps(lemon), /lime|Coastal/);
  assert.match(steps(lemon), /lemon finish/);
  const both = makePlan(['coastal-fire', 'lemon-chicken'], false);
  assert.match(details(both)['Chicken tenderloins'], /^4 lb total/);
  assert.match(steps(both), /each fresh finish over its own batch/);
});

test('oven jobs are sequenced and the historical sous-vide temperature is never a cooking step', () => {
  const full = steps(makePlan(menu, false));
  assert.match(full, /350°F.*400°F.*400–425°F.*145°F.*at least 3 minutes.*450°F.*165°F/);
  assert.doesNotMatch(full, /134°F/);
  const dessert = makePlan(['brownies'], false);
  assert.doesNotMatch(steps(dessert), /chicken|beef|grill|potato/);
  assert.match(details(dessert)['Dark chocolate'], /170 g/);
  assert.match(details(dessert)['Espresso powder'], /optional/);
});

test('single dish shopping scopes include required preparations even when selected outside the menu', () => {
  for (const [ids, half, cards, checks] of [
    [['brownies'], false, 1, 11],
    [['crostini'], false, 5, 23],
    [['wedges', 'chimichurri'], true, 2, 15],
    [['crostini', 'salad'], false, 6, 28],
    [menu, false, 11, 50],
  ]) {
    const plan = makePlan(ids, half);
    assert.equal(plan.included.length, cards);
    assert.equal(plan.items.length, checks);
  }
  assert.deepEqual(makePlan(['salad'], false).included, ['pickled-onions', 'salad']);
});
