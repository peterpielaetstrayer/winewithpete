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
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('en').trim().replace(/\s+/g, ' ');
}

export function queryExperiences(items: readonly Experience[], filters: ExploreQuery = {}): Experience[] {
  const words = normalizeSearch(filters.term ?? '').split(' ').filter(Boolean);
  const matches = items.filter(item => {
    if (filters.intent && filters.intent !== 'all' && !item.intents.includes(filters.intent)) return false;
    if (filters.format && filters.format !== 'all' && !item.links.some(link => link.format === filters.format)) return false;
    if (!words.length) return true;
    const text = normalizeSearch([
      item.title, item.eyebrow, item.summary, ...item.tags,
      ...item.links.flatMap(link => [link.label, ...(link.keywords ?? [])]), item.minutes === undefined ? '' : String(item.minutes),
    ].join(' '));
    return words.every(word => text.includes(word));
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

export function selectDestination(experience: Experience, format: CatalogFormat, term: string) {
  // A shared word (such as the supper name) shouldn't send a visitor to a specific dish.
  const title = normalizeSearch(experience.title);
  const words = normalizeSearch(term).split(' ').filter(word => word.length >= 3 && !title.includes(word));
  const matched = experience.links.filter(link => {
    if (link.format !== 'recipe') return false;
    const text = normalizeSearch([link.label, ...(link.keywords ?? [])].join(' '));
    return words.some(word => text.includes(word));
  });
  if ((format === 'all' || format === 'recipe') && matched.length === 1) return matched[0];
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
