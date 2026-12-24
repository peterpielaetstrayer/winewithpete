import type { Experience, Format, Intent } from '@/data/explore/experiences';

export type CatalogIntent = Intent | 'all';
export type CatalogFormat = Format | 'all';
export type CatalogOrder = 'curated' | 'az';
export type ExploreQuery = {
  term?: string;
  intent?: CatalogIntent;
  format?: CatalogFormat;
  order?: CatalogOrder;
};

export const PAGE_SIZE = 12;

export function normalizeSearch(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('en')
    .replace(/['’]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

// Keep short terms like “tea” distinct from “Château” and “steak”.
// Longer prefixes still find variants such as “brownie” and “brownies”.
function matchesWord(tokens: readonly string[], word: string) {
  return tokens.some(token => token === word || (word.length >= 4 && token.startsWith(word)));
}

export function queryExperiences(items: readonly Experience[], filters: ExploreQuery = {}): Experience[] {
  const words = normalizeSearch(filters.term ?? '').split(' ').filter(Boolean);
  const matches = items.filter(item => {
    if (filters.intent && filters.intent !== 'all' && !item.intents.includes(filters.intent)) return false;
    const printable = Boolean(item.printHint) || item.links.some(link => link.format === 'print');
    if (filters.format === 'print') {
      if (!printable) return false;
    } else if (filters.format && filters.format !== 'all' && !item.links.some(link => link.format === filters.format)) {
      return false;
    }
    if (!words.length) return true;
    const text = normalizeSearch([
      printable ? 'printable' : '', item.title, item.eyebrow, item.summary, ...item.tags,
      ...item.links.flatMap(link => [link.label, ...(link.keywords ?? [])]), item.minutes === undefined ? '' : String(item.minutes),
    ].join(' ')).split(' ');
    return words.every(word => matchesWord(text, word));
  });
  return matches.sort((a, b) => {
    if (filters.order === 'az') {
      return a.title.localeCompare(b.title, 'en', { sensitivity: 'base' }) || a.id.localeCompare(b.id);
    }
    // A chosen lane should surface experiences built for that purpose first,
    // followed by cross-lane inspiration. The first intent is the primary lane.
    if (filters.intent && filters.intent !== 'all') {
      const aPrimary = a.intents[0] === filters.intent;
      const bPrimary = b.intents[0] === filters.intent;
      if (aPrimary !== bPrimary) return aPrimary ? -1 : 1;
    }
    return a.rank - b.rank || a.title.localeCompare(b.title);
  });
}

export function matchingRecipes(experience: Experience, term: string) {
  // Use the dish words, ignoring context like the name of the meal. Require
  // them to resolve to one recipe so "potatoes sauce" still opens the menu.
  const title = normalizeSearch(experience.title).split(' ');
  const recipes = experience.links.filter(link => link.format === 'recipe').map(link => ({
    link,
    name: normalizeSearch(link.label).split(' '),
    text: normalizeSearch([link.label, ...(link.keywords ?? [])].join(' ')).split(' '),
  }));
  const words = normalizeSearch(term).split(' ').filter(word =>
    word.length >= 3 && !title.includes(word) && recipes.some(recipe => matchesWord(recipe.text, word))
  );
  if (!words.length) return [];
  // Prefer a named dish over an ingredient match. Ties stay in menu order.
  return recipes.filter(recipe => words.every(word => matchesWord(recipe.text, word)))
    .map(recipe => ({ link: recipe.link, score: words.filter(word => matchesWord(recipe.name, word)).length }))
    .sort((a, b) => b.score - a.score)
    .map(recipe => recipe.link);
}

export function selectDestination(experience: Experience, format: CatalogFormat, term: string, matches = matchingRecipes(experience, term)) {
  if (matches.length && (format === 'all' || format === 'recipe' || (format === 'print' && experience.printHint))) return matches[0];
  return experience.links.find(link => link.format === format)
    ?? experience.links.find(link => link.href === experience.primaryHref)!;
}

export function visiblePage(results: readonly Experience[], count: number): Experience[] {
  return results.slice(0, Math.max(1, count) * PAGE_SIZE);
}

export function validateCatalog(items: readonly Experience[]): string[] {
  const problems: string[] = [];
  const seen = new Set<string>();
  for (const item of items) {
    if (seen.has(item.id)) problems.push('Duplicate experience id: ' + item.id);
    seen.add(item.id);
    if (!item.title.trim()) problems.push('Missing title: ' + item.id);
    if (!item.primaryHref.startsWith('/')) problems.push('Nonlocal primary destination: ' + item.id);
    if (!item.links.some(link => link.href === item.primaryHref)) problems.push('Primary route missing from formats: ' + item.id);
    if (!item.links.length) problems.push('Experience has no readable format: ' + item.id);
    const linked = new Set<string>();
    for (const link of item.links) {
      if (!link.href.startsWith('/')) problems.push('Unapproved external or private link: ' + item.id);
      if (linked.has(link.href)) problems.push('Duplicate resource link: ' + item.id + ' / ' + link.href);
      linked.add(link.href);
    }
  }
  return problems;
}
