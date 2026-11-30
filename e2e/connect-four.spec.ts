import { expect, test } from '@playwright/test';
import { trackProblems } from './helpers';

/**
 * Four Flowers, played rather than inspected.
 *
 * The engine already proves gravity and a soft neighbour. This file is the
 * seam: a child can tap the glowing middle column and see a flower drop in
 * under fifteen seconds, with a finger, without hovering.
 */

test.describe('four flowers', () => {
  test('the first glowing column drops a flower in under 15 seconds', async ({ page }) => {
    const problems = trackProblems(page);
    await page.goto('/play/connect-four/');

    const started = Date.now();
    await expect(page.getByRole('status')).toHaveText('Tap a glowing column.');
    await page.locator('.pb-four-col.is-opening').click();
    await expect(page.locator('.pb-four__celebrate')).toContainText('Your flower dropped!');
    await expect(page.getByRole('status')).toHaveText('Your flower dropped!');
    expect(Date.now() - started).toBeLessThan(15_000);
    expect(problems).toEqual([]);
  });

  test('loads seven columns', async ({ page }) => {
    const problems = trackProblems(page);
    await page.goto('/play/connect-four/');

    await expect(page.getByRole('heading', { name: 'Four Flowers for kids' })).toBeVisible();
    await expect(page.getByRole('grid', { name: 'Four flowers bed, seven columns' })).toBeVisible();
    await expect(page.getByRole('button', { name: /Drop in column/ })).toHaveCount(7);
    expect(problems).toEqual([]);
  });
});
