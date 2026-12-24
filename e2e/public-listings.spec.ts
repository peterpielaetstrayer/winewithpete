import { test, expect } from '@playwright/test';

const listings = [
  {
    path: '/recipes', api: '/api/products?category=digital', retry: 'Retry guides',
    empty: 'More guides are being prepared.', other: 'Browse the free collection', href: '/explore',
    record: { id: 'test-recipe', name: 'Weekend supper guide', image_path: null },
    name: 'Weekend supper guide',
  },
  {
    path: '/gatherings', api: '/api/events', retry: 'Retry calendar',
    empty: 'Nothing public is on the calendar right now.', other: 'Plan your own gathering', href: '/guides/set-a-table',
    record: { id: 'test-table', title: 'Sample supper', event_date: '2035-05-01T12:00:00Z', current_attendees: 0 },
    name: 'Sample supper',
  },
  {
    path: '/essays', api: '/api/essays', retry: 'Retry essays',
    empty: 'There are no featured essays right now.', other: 'Read on Substack', href: 'https://winewithpete.substack.com',
    record: { id: 'test-essay', title: 'A story to share', url: 'https://example.org/story' },
    name: 'A story to share',
  },
];

for (const listing of listings) {
  test(listing.path + ' distinguishes failed, malformed, populated and empty listings', async ({ page }) => {
    let reads = 0;
    await page.route(url => url.pathname + url.search === listing.api, async route => {
      reads++;
      if (reads === 1) return route.fulfill({ status: 503, json: { success: false } });
      if (reads === 2) return route.fulfill({ json: { success: true, data: [null] } });
      return route.fulfill({ json: { success: true, data: reads === 3 ? [listing.record] : [] } });
    });
    await page.goto(listing.path);
    const retry = page.getByRole('button', { name: listing.retry });
    await expect(retry).toBeVisible();
    await expect(page.getByText(listing.empty)).toHaveCount(0);
    await expect(page.getByRole('link', { name: new RegExp(listing.other) })).toHaveAttribute('href', listing.href);
    await retry.click();
    await expect.poll(() => reads).toBe(2);
    await expect(retry).toBeVisible();
    await expect(page.getByText(listing.empty)).toHaveCount(0);
    await retry.press('Enter');
    await expect(page.getByText(listing.name, { exact: true })).toBeVisible();
    await expect(retry).toHaveCount(0);
    await page.reload();
    await expect(page.getByText(listing.empty)).toBeVisible();
    await expect(retry).toHaveCount(0);
    expect(reads).toBe(4);
  });
}

test('the home essay card describes the destination', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('link', { name: /Browse essays/i })).toHaveAttribute('href', '/essays');
});
