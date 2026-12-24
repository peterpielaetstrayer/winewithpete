import { expect, test } from '@playwright/test';

test('a brownie shopper keeps the dessert list through prep, Back and reload without rewriting a menu', async ({ page }) => {
  await page.goto('/guides/cabana-supper#brownies');
  const menu = page.locator('#menu');
  const list = page.locator('#shopping-brownies');
  const saved = () => page.evaluate(() => localStorage.getItem('wwp.cabana.menu.1'));
  await expect(page.locator('#brownies h2')).toBeInViewport();
  await menu.getByRole('button', { name: 'Save menu' }).click();
  const value = await saved();
  expect(value).toBeTruthy();
  await page.locator('#shopping input').first().check();
  await page.locator('#brownies').getByRole('link', { name: 'Shop for brownies' }).click();
  await expect(list).toBeFocused();
  await expect(list.locator('h2')).toBeInViewport();
  await expect(list.getByRole('checkbox')).toHaveCount(11);
  await expect(list).not.toContainText(/chicken|beef/i);
  await list.getByRole('checkbox').first().check();
  await list.getByRole('link', { name: 'Prep timeline' }).click();
  await expect(page.locator('#timing-brownies')).toContainText('Bake the brownies');
  await expect(page.locator('#timing-brownies')).not.toContainText(/chicken|beef/i);
  await page.goBack();
  await expect(list.locator('h2')).toBeInViewport();
  await expect(list.getByRole('checkbox').first()).toBeChecked();
  await list.getByRole('link', { name: 'My menu list' }).click();
  await expect(page.locator('#shopping h2')).toBeInViewport();
  await expect(page.locator('#shopping input')).toHaveCount(50);
  await expect(page.locator('#shopping input').first()).toBeChecked();
  await page.goBack();
  await expect(list).toBeVisible();
  await page.reload();
  await expect(list.locator('h2')).toBeInViewport();
  await expect(list.getByRole('checkbox')).toHaveCount(11);
  expect(await saved()).toBe(value);
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('#shopping')).toBeHidden();
  await expect(list).toBeVisible();
  await expect(page.locator('#timing-brownies')).toBeVisible();
  await expect(page.locator('#crostini')).toBeHidden();
});

test('an empty menu prints a clear message while individual and bundled recipe print remain available', async ({ page }) => {
  await page.goto('/guides/cabana-supper#menu');
  await page.locator('#menu').getByRole('button', { name: 'Start empty' }).click();
  await page.emulateMedia({ media: 'print' });
  await expect(page.getByText(/Your menu is empty/)).toBeVisible();
  await expect(page.locator('#cabana section:visible')).toHaveCount(1);
  await page.emulateMedia({ media: 'screen' });
  await page.evaluate(() => { window.print = () => {}; });
  const dish = page.locator('#crostini');
  for (const [action, expected] of [
    ['Print card only', ['crostini']],
    ['Print with preparations (5 cards)', ['crostini', 'tenderloin', 'chimichurri', 'aioli', 'pickled-onions']],
  ] as const) {
    await dish.getByRole('button', { name: action }).click();
    await page.emulateMedia({ media: 'print' });
    expect(await page.locator('#cabana section:visible').evaluateAll(nodes => nodes.map(n => n.id))).toEqual(expected);
    await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
    await page.emulateMedia({ media: 'screen' });
  }
  await dish.getByRole('link', { name: 'Prep this recipe' }).click();
  await expect(page.locator('#timing-crostini')).toContainText('5 cards · 23');
  await page.locator('#timing-crostini').getByRole('link', { name: 'Shopping list' }).click();
  await expect(page.locator('#shopping-crostini')).toContainText('2 lb for the crostini');
  await page.locator('#shopping-crostini').getByRole('button', { name: 'Print shopping list' }).click();
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('#shopping-crostini')).toBeVisible();
  await expect(page.locator('#cabana section:visible')).toHaveCount(1);
});

test('one pan of wedges can travel with a full batch of sauce', async ({ page }) => {
  await page.goto('/guides/cabana-supper#wedges');
  const card = page.locator('#wedges');
  await card.getByRole('button', { name: /One pan/ }).click();
  await card.getByRole('link', { name: /Shop for wedges/ }).click();
  const list = page.locator('#shopping-wedges-sauce-half');
  await expect(list).toContainText('2 cards · 15');
  await expect(list).toContainText('1½ lb');
  await expect(list).toContainText('¾ cup chimichurri');
  await page.reload();
  await expect(list).toContainText('1½ lb');
  await expect(list.locator('h2')).toBeInViewport();
  await list.getByRole('link', { name: 'Use one pan and open recipe' }).click();
  await expect(card.locator('h2')).toBeInViewport();
  await expect(card).toContainText('1½ lb');
  await page.getByRole('navigation', { name: 'Cabana supper' }).getByRole('link', { name: 'Shop' }).click();
  await expect(page.locator('#shopping-wedges-half')).toContainText('1½ lb');
});

test('recipe index links to all eleven preparations even when older listings fail', async ({ page }) => {
  await page.route('**/api/products*', route => route.fulfill({ status: 503, json: { success: false } }));
  await page.goto('/recipes');
  const guide = page.getByTestId('supper-guide');
  await guide.locator('summary').click();
  await expect(guide.locator('li a')).toHaveCount(11);
  await guide.getByRole('link', { name: /brownies/i }).click();
  await expect(page.locator('#brownies h2')).toBeInViewport();
  await page.locator('#brownies').getByRole('link', { name: 'Shop for brownies' }).click();
  await expect(page.locator('#shopping-brownies input')).toHaveCount(11);
});
