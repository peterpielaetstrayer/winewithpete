import { expect, test } from '@playwright/test';

test('keyboard visitors can skip the shared navigation on the homepage', async ({ page }) => {
  await page.goto('/');
  const skipLink = page.getByRole('link', { name: 'Skip to content' });
  await page.keyboard.press('Tab');
  await expect(skipLink).toBeFocused();
  await expect(skipLink).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#site-content$/);
  await expect(page.locator('#site-content')).toBeVisible();
});

test('editorial and utility pages expose exactly one main landmark', async ({ page }) => {
  for (const route of ['/', '/explore', '/join', '/plan', '/guides/better-taco-night/print', '/guides/learn-to-notice-wine', '/guides/learn-to-notice-wine/print', '/rejoin']) {
    await page.goto(route);
    await expect(page.getByRole('main')).toHaveCount(1);
    await expect(page.getByRole('main')).toHaveAttribute('id', 'site-content');
  }
});

test('private gathering inquiry composer prepares an email without sending or storing it', async ({ page }) => {
  for (const { route, kind, subject } of [
    { route: '/signature-table', kind: 'signature', subject: 'Signature Table inquiry' },
    { route: '/plan', kind: 'blueprint', subject: 'Gathering Blueprint inquiry' },
  ]) {
    await page.goto(route);
    const composer = page.getByTestId(`private-inquiry-${kind}`);
    await composer.getByLabel('Where would this happen?').fill('Norfolk, Virginia');
    await composer.getByLabel('What’s bringing everyone together?').fill('A dinner for old friends.');
    await composer.getByLabel('When are you imagining?').fill('Early spring');
    await composer.getByRole('button', { name: 'Prepare an email' }).click();
    await expect(composer.getByTestId('prepared-inquiry')).toBeVisible();
    const href = await composer.getByTestId('open-inquiry-email').getAttribute('href');
    expect(href).toContain('mailto:');
    expect(decodeURIComponent(href || '')).toContain(subject);
    expect(decodeURIComponent(href || '')).toContain('Norfolk, Virginia');
    expect(decodeURIComponent(href || '')).toContain('A dinner for old friends.');
    await expect(composer.getByText('Nothing is sent to Pete or saved on the site.', { exact: false })).toBeVisible();
  }
});

test('Explore has honest deduplicated content and no mobile overflow', async ({ page }) => {
  await page.goto('/explore');
  await expect(page.getByRole('heading', { name: 'A good evening starts somewhere.' })).toBeVisible();
  await expect(page.getByRole('heading', { name: '7 experiences' })).toBeVisible();
  await expect(page.locator('[data-testid="explore-results"] > article')).toHaveCount(7);
  await expect(page.locator('[data-experience-id="giscours-vertical"]')).toHaveCount(1);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /index, follow/);
  const width = await page.evaluate(() => ({ screen: window.innerWidth, actual: document.documentElement.scrollWidth }));
  expect(width.actual).toBeLessThanOrEqual(width.screen + 2);
});

test('search ignores accents and clear action restores catalog', async ({ page }) => {
  await page.goto('/explore');
  await page.getByRole('searchbox', { name: 'Search the collection' }).fill('chateau');
  await expect(page.getByRole('heading', { name: '1 experience' })).toBeVisible();
  await expect(page.locator('[data-experience-id="giscours-vertical"]')).toBeVisible();
  await expect(page.locator('[data-experience-id="better-taco-night"]')).toHaveCount(0);
  await page.getByRole('button', { name: 'Clear search' }).click();
  await expect(page.locator('[data-testid="explore-results"] > article')).toHaveCount(7);
});

test('task and format filters compose, and empty results can be reset', async ({ page }) => {
  await page.goto('/explore');
  await page.getByRole('button', { name: 'Taste', exact: true }).click();
  await expect(page.locator('[data-testid="explore-results"] > article')).toHaveCount(2);
  await expect(page.locator('[data-experience-id="learn-to-notice-wine"]')).toBeVisible();
  await page.getByText('Format & sort').click();
  await page.getByRole('combobox', { name: 'Filter by format' }).selectOption('recipe');
  await expect(page.getByText('Nothing on this shelf yet.')).toBeVisible();
  await page.getByRole('button', { name: 'See the whole collection' }).click();
  await expect(page.locator('[data-testid="explore-results"] > article')).toHaveCount(7);
  await page.getByRole('combobox', { name: 'Filter by format' }).selectOption('print');
  await expect(page.locator('[data-testid="explore-results"] > article')).toHaveCount(5);
  await expect(page.locator('[data-experience-id="better-taco-night"]')).toBeVisible();
  await expect(page.locator('[data-experience-id="learn-to-notice-wine"]')).toBeVisible();
});

test('Gather includes the published host experience and intentionally related tables', async ({ page }) => {
  await page.goto('/explore');
  await page.getByRole('group', { name: 'Explore by purpose' }).getByRole('button', { name: 'Gather' }).click();
  await expect(page.getByRole('heading', { name: '6 experiences' })).toBeVisible();
  await expect(page.locator('[data-testid="explore-results"] > article')).toHaveCount(6);
  await expect(page.locator('[data-experience-id="set-a-table"]')).toBeVisible();
  await expect(page.locator('[data-testid="explore-results"] > article').first()).toHaveAttribute('data-experience-id', 'set-a-table');
  await expect(page.locator('[data-experience-id="seoul-bowl-table"]')).toBeVisible();
  await expect(page.locator('[data-experience-id="learn-to-notice-wine"]')).toHaveCount(0);
});

test('visitors can navigate to a real recipe and alternate printed format', async ({ page }) => {
  await page.goto('/explore');
  const taco = page.locator('[data-experience-id="better-taco-night"]');
  await expect(taco.getByRole('link', { name: 'Cook with the guide' })).toHaveAttribute('href', '/guides/better-taco-night');
  await taco.getByRole('link', { name: /Printable recipe/ }).click();
  await expect(page.getByRole('heading', { name: 'The Perfect Bean & Cheese Burrito' })).toBeVisible();
  await expect(page.getByText('Kitchen-test draft.', { exact: true })).toBeVisible();
});

test('Recipes & Guides shelves the available Better Taco Night field guide', async ({ page }) => {
  await page.goto('/recipes');
  await expect(page.getByRole('heading', { name: 'The Better Taco Night' })).toBeVisible();
  await expect(page.getByText('kitchen-test draft, not a finalized recipe', { exact: false })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Cook with the guide' })).toHaveAttribute('href', '/guides/better-taco-night');
  await expect(page.getByRole('link', { name: 'Printable draft' })).toHaveAttribute('href', '/guides/better-taco-night/print');
});

test('Explore is reachable from the navigation without removing Journal', async ({ page, isMobile }) => {
  await page.goto('/journal');
  if (isMobile) {
    await page.getByRole('button', { name: 'Open menu' }).click();
    await page.getByRole('navigation', { name: 'Mobile navigation' }).getByRole('link', { name: 'Explore' }).click();
  } else {
    await page.getByRole('navigation', { name: 'Primary navigation' }).getByRole('link', { name: 'Explore' }).click();
  }
  await expect(page).toHaveURL(/\/explore$/);
  await expect(page.getByRole('heading', { name: 'A good evening starts somewhere.' })).toBeVisible();
});

test('approved editorial photos load at real browser widths', async ({ page }) => {
  await page.goto('/explore');
  const keys = [
    'hero-seoul-bowl', 'from-fire', 'wine-table', 'set-table',
    'work-service', 'ingredients', 'fire-wings', 'outside-cheese',
  ];
  for (const key of keys) {
    const photo = page.locator('img[data-editorial-photo="' + key + '"]').first();
    await expect(photo).toHaveAttribute('src', /explore-v03/);
    await photo.scrollIntoViewIfNeeded();
    await expect.poll(() => photo.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0), { timeout: 15_000 }).toBe(true);
  }
});

test('a dinner search survives Back and gives the reader a tasting to try', async ({ page }) => {
  await page.goto('/explore');
  const search = page.getByRole('searchbox', { name: 'Search the collection' });
  await page.getByRole('button', { name: 'Stories', exact: true }).click();
  await search.fill('chocolate tart');
  await page.getByText('Format & sort').click();
  await page.getByLabel('Filter by format').selectOption('story');
  await page.getByLabel('Sort experiences').selectOption('az');
  const results = page.getByTestId('explore-results');
  await results.getByRole('link', { name: 'Read the table story' }).click();
  await expect(page.getByRole('link', { name: 'Try the tasting lesson' })).toHaveAttribute('href', '/guides/learn-to-notice-wine');
  await page.goBack();
  await expect(search).toHaveValue('chocolate tart');
  await expect(page.getByRole('button', { name: 'Stories', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[aria-label="Filter by format"]')).toHaveValue('story');
  await expect(page.locator('[aria-label="Sort experiences"]')).toHaveValue('az');
  await expect(results.locator('article')).toHaveCount(1);
  await expect(page).toHaveURL(/\/explore$/);
  await page.getByRole('button', { name: 'Clear filters' }).click();
  await expect(results.locator('article')).toHaveCount(7);
});

test('print results open the printable version and keep the lesson available', async ({ page }) => {
  await page.goto('/explore');
  await page.getByText('Format & sort').click();
  await page.getByLabel('Filter by format').selectOption('print');
  const card = page.locator('[data-experience-id="learn-to-notice-wine"]');
  await expect(card.getByRole('link').first()).toHaveAttribute('href', '/guides/learn-to-notice-wine/print');
  await expect(card.getByRole('link').nth(1)).toHaveAttribute('href', '/guides/learn-to-notice-wine/print');
  await expect(card.getByRole('link', { name: 'Try the tasting lesson' })).toHaveAttribute('href', '/guides/learn-to-notice-wine');
});

test('a reader can plan a gathering directly from the Seoul dinner or Gather', async ({ page }) => {
  for (const route of ['/tables/seoul-bowl-table', '/gather']) {
    await page.goto(route);
    await expect(page.getByRole('navigation', { name: 'Footer navigation' }).getByRole('link', { name: 'Explore' })).toHaveAttribute('href', '/explore');
    await page.locator('a[href="/guides/set-a-table"]').click();
    await expect(page).toHaveURL(/\/guides\/set-a-table$/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/Set a table\s*worth staying at/i);
  }
});

test('one Cabana recipe leads back to the menu and its companion without losing progress', async ({ page }) => {
  await page.goto('/explore');
  await page.getByRole('searchbox').fill('potatoes');
  const preview = page.locator('[data-experience-id="cabana-supper"]');
  await preview.getByRole('link', { name: /^Crispy herb potato wedges/ }).click();
  await expect(page).toHaveURL(/cabana-supper#wedges$/);
  const wedges = page.locator('#wedges');
  const sauce = page.locator('#chimichurri');
  await expect(wedges.getByRole('heading', { level: 2 })).toBeInViewport();
  await expect(wedges).toContainText('3 lb');
  await wedges.getByRole('button', { name: /One pan/ }).click();
  await expect(wedges).toContainText('1½ lb');
  await expect(wedges).toContainText('⅜ tsp');
  await expect(wedges).toContainText('Untested half batch');
  await expect(wedges).not.toContainText(/two roomy|2 sheet pans/);
  await wedges.getByRole('checkbox').first().check();
  await wedges.getByRole('link', { name: 'Back to the menu' }).click();
  await expect(page.locator('#menu-heading')).toBeInViewport();
  await page.locator('#menu a[href="#chimichurri"]').click();
  await expect(sauce.getByRole('heading', { level: 2 })).toBeInViewport();
  await expect(sauce).toContainText('About 2 cups');
  await sauce.getByRole('checkbox').first().check();
  await sauce.getByRole('link', { name: 'go to the wedges' }).click();
  await expect(wedges.getByRole('checkbox').first()).toBeChecked();
  await wedges.getByRole('button', { name: /Two pans/ }).click();
  await expect(wedges.getByRole('checkbox').first()).not.toBeChecked();
  await expect(sauce.getByRole('checkbox').first()).toBeChecked();
  await expect(wedges).toContainText('6–8 side portions');
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1);
});

test('a named Cabana recipe opens directly from its search result', async ({ page }) => {
  await page.goto('/explore');
  const search = page.getByRole('searchbox');
  const cover = page.locator('[data-experience-id="cabana-supper"] a').first();
  await search.fill('Cabana');
  await expect(cover).toHaveAttribute('href', '/guides/cabana-supper');
  await search.fill('potatoes');
  await expect(cover).toHaveAttribute('href', '/guides/cabana-supper#wedges');
  await search.fill('chimichurri');
  await expect(cover).toHaveAttribute('href', '/guides/cabana-supper#chimichurri');
  await cover.click();
  await expect(page.locator('#sauce-heading')).toBeInViewport();
});

test('Cabana cooks can use the keyboard to find sauce and return to the wedges', async ({ page }) => {
  await page.goto('/explore');
  const tile = page.getByRole('button', { name: 'Explore Cook', exact: true });
  await tile.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#explore-collection')).toBeFocused();
  await page.keyboard.press('Tab');
  const search = page.getByRole('searchbox');
  await expect(search).toBeFocused();
  await search.fill('sauce');
  await page.getByText('Format & sort').click();
  await page.getByRole('combobox', { name: 'Filter by format' }).selectOption('recipe');
  const cover = page.getByRole('link', { name: 'Open The Cabana Supper · Cabana chimichurri' });
  await expect(cover).toHaveAttribute('href', '/guides/cabana-supper#chimichurri');
  await cover.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#sauce-heading')).toBeInViewport();
  await page.getByRole('link', { name: 'go to the wedges' }).click();
  await expect(page.locator('#wedges-heading')).toBeInViewport();
  await expect(page.locator('#wedges')).toContainText('7–10 min parboil');
  await expect(page.locator('#wedges')).toContainText('35–45 min roast');
  await expect(page.getByRole('group', { name: 'Choose the potato batch' })).toHaveAccessibleDescription(/clears the potato checks/);
  await page.getByRole('link', { name: 'Start with the chimichurri' }).click();
  await expect(page.locator('#sauce-heading')).toBeInViewport();
});

test('Cabana has eleven direct links and remembers a dessert-only menu separately from bookmarks', async ({ page }) => {
  await page.goto('/explore');
  const index = page.locator('[data-experience-id="cabana-supper"] details');
  await index.locator('summary').click();
  const recipes = index.getByRole('link');
  await expect(recipes).toHaveCount(11);
  expect(new Set(await recipes.evaluateAll(links => links.map(link => link.getAttribute('href')))).size).toBe(11);
  await index.getByRole('link', { name: 'Green goddess' }).click();
  await expect(page.locator('#green-goddess h2')).toBeInViewport();
  await page.getByRole('combobox', { name: 'Jump to a recipe' }).selectOption('brownies');
  const dessert = page.locator('#brownies');
  await expect(dessert.locator('h2')).toBeInViewport();
  await dessert.getByRole('button', { name: 'Save recipe' }).click();
  const menu = page.locator('#menu');
  await menu.getByRole('button', { name: 'Start empty' }).click();
  await menu.getByRole('button', { name: /Add Dark chocolate/ }).click();
  await expect(page.locator('#timing')).toContainText('30 minutes');
  await expect(page.locator('#shopping')).toContainText('170 g');
  await menu.getByRole('button', { name: 'Save menu' }).click();
  await page.reload();
  await expect(menu).toContainText('Your saved menu is open');
  await expect(dessert.getByRole('button', { name: 'Saved here' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#shopping')).not.toContainText('Chicken');
  await page.emulateMedia({ media: 'print' });
  await expect(dessert).toBeVisible();
  await expect(page.locator('#wedges')).toBeHidden();
  await expect(page.locator('#timing')).toBeVisible();
  await page.emulateMedia({ media: 'screen' });
  await menu.getByRole('button', { name: 'Forget saved menu' }).click();
  await page.reload();
  await expect(dessert.getByRole('button', { name: 'Saved here' })).toBeVisible();
  await expect(page.locator('#shopping')).toContainText('Chicken');
});

test('Cabana counts shared pickles once and can print one recipe outside the menu', async ({ page }) => {
  await page.goto('/guides/cabana-supper');
  const menu = page.locator('#menu');
  await menu.getByRole('button', { name: 'Start empty' }).click();
  await menu.getByRole('button', { name: /Add Beef tenderloin crostini/ }).click();
  await menu.getByRole('button', { name: /Add Summer romaine/ }).click();
  await expect(menu).toContainText('6 of 11 included');
  await expect(page.locator('#shopping li').filter({ hasText: 'Red onions' })).toHaveCount(1);
  await expect(page.locator('#timing')).toContainText('Split one batch');
  await menu.getByRole('button', { name: 'Wedges & sauce' }).click();
  await page.locator('#wedges').getByRole('button', { name: /One pan/ }).click();
  await expect(page.locator('#shopping')).toContainText('1½ lb');
  await page.evaluate(() => { window.print = () => {}; });
  await page.locator('#aioli').getByRole('button', { name: 'Print recipe' }).click();
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('#aioli')).toBeVisible();
  for (const selector of ['#menu', '#shopping', '#timing', '#wedges']) await expect(page.locator(selector)).toBeHidden();
  await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
  await expect(page.locator('#aioli')).toBeHidden();
  await expect(page.locator('#wedges')).toBeVisible();
  await expect(page.locator('#chimichurri')).toBeVisible();
});

test('the opening shortcut focuses search and printable results explain in-page controls', async ({ page }) => {
  await page.goto('/explore');
  await page.getByRole('link', { name: 'Search & browse' }).click();
  const search = page.getByRole('searchbox', { name: 'Search the collection' });
  await expect(search).toBeFocused();
  await expect(search).toBeInViewport();
  await search.fill('tea');
  await expect(page.locator('[data-experience-id]')).toHaveCount(1);
  await expect(page.locator('[data-experience-id="learn-to-notice-wine"]')).toBeVisible();
  await search.fill('dinner party');
  await expect(page.locator('[data-experience-id]').first()).toHaveAttribute('data-experience-id', 'set-a-table');
  await search.clear();
  await page.getByText('Format & sort').click();
  await page.getByLabel('Filter by format').selectOption('print');
  const wings = page.locator('[data-experience-id="chipotle-lime-fire-wings"]');
  const planner = page.locator('[data-experience-id="set-a-table"]');
  await expect(wings).toContainText('Print recipe');
  await expect(planner).toContainText('Print your score');
  await expect(wings.getByRole('link').first()).toHaveAttribute('href', '/recipes/chipotle-lime-fire-wings');
  await expect(planner.getByRole('link').first()).toHaveAttribute('href', '/guides/set-a-table');
});
