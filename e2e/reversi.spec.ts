import { expect, test } from '@playwright/test';
import { trackProblems } from './helpers';

/**
 * Lily Pads, played rather than inspected.
 *
 * The engine already proves the four opening flips. This file is the seam: a
 * child can tap the glowing pad and flip a stone in under fifteen seconds,
 * with a finger, without hovering.
 */

test.describe('lily pads', () => {
  test('the first glowing pad flips a stone in under 15 seconds', async ({ page }) => {
    const problems = trackProblems(page);
    await page.goto('/play/reversi/');

    const started = Date.now();
    await expect(page.getByRole('status')).toHaveText('Tap the glowing pad.');
    await page.locator('.pb-lily-pad.is-opening').click();
    await expect(page.locator('.pb-lily__celebrate')).toContainText('The pad flipped!');
    await expect(page.getByRole('status')).toHaveText('The pad flipped!');
    expect(Date.now() - started).toBeLessThan(15_000);
    expect(problems).toEqual([]);
  });

  test('loads an eight-by-eight lily pad pond', async ({ page }) => {
    const problems = trackProblems(page);
    await page.goto('/play/reversi/');

    await expect(page.getByRole('heading', { name: 'Lily Pads for kids' })).toBeVisible();
    await expect(page.getByRole('grid', { name: 'Lily pad pond, eight by eight' })).toBeVisible();
    expect(problems).toEqual([]);
  });
});
