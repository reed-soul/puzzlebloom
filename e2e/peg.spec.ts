import { expect, test } from '@playwright/test';
import { trackProblems } from './helpers';

/**
 * Peg Pond, played rather than inspected.
 *
 * The engine already proves the four opening hops into the centre. This file
 * is the seam: a child can tap the glowing seed and then the glowing pad in
 * under fifteen seconds, with a finger, without a keyboard.
 */

test.describe('peg pond', () => {
  test('the first glowing hop lands in under 15 seconds', async ({ page }) => {
    const problems = trackProblems(page);
    await page.goto('/play/peg/');

    const started = Date.now();
    await expect(page.getByRole('status')).toHaveText('Tap the glowing seed.');
    await page.locator('.pb-peg-hole.is-opening').click();
    await expect(page.getByRole('status')).toHaveText('Tap the glowing pad.');
    await page.locator('.pb-peg-hole.is-opening').click();
    await expect(page.locator('.pb-peg__celebrate')).toContainText('The seed hopped!');
    await expect(page.getByRole('status')).toHaveText('The seed hopped!');
    expect(Date.now() - started).toBeLessThan(15_000);
    expect(problems).toEqual([]);
  });

  test('loads the English lily pad pond', async ({ page }) => {
    const problems = trackProblems(page);
    await page.goto('/play/peg/');

    await expect(page.getByRole('heading', { name: 'Peg Pond for kids' })).toBeVisible();
    await expect(page.getByRole('grid', { name: 'Lily pad pond, English board' })).toBeVisible();
    expect(problems).toEqual([]);
  });
});
