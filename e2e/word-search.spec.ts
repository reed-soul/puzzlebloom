import { expect, test } from '@playwright/test';
import { trackProblems } from './helpers';

/**
 * Word Meadow, played rather than inspected.
 *
 * The engine already proves a first-and-last tap finds a placed word. This
 * file is the seam: a child can tap the two glowing letters of the shortest
 * word in under fifteen seconds, with a finger, without dragging.
 */

test.describe('word meadow', () => {
  test('the first glowing word is found in under 15 seconds', async ({ page }) => {
    const problems = trackProblems(page);
    await page.goto('/play/word-search/');

    const started = Date.now();
    await expect(page.getByRole('status')).toHaveText('Tap the first glowing letter.');
    await page.locator('.pb-words-cell.is-opening').click();
    await expect(page.getByRole('status')).toHaveText('Tap the last glowing letter.');
    await page.locator('.pb-words-cell.is-opening').click();
    await expect(page.locator('.pb-words__celebrate')).toContainText('You found a word!');
    await expect(page.getByRole('status')).toHaveText('You found a word!');
    expect(Date.now() - started).toBeLessThan(15_000);
    expect(problems).toEqual([]);
  });

  test('loads an eight-by-eight letter meadow', async ({ page }) => {
    const problems = trackProblems(page);
    await page.goto('/play/word-search/');

    await expect(page.getByRole('heading', { name: 'Word Meadow for kids' })).toBeVisible();
    await expect(page.getByRole('grid', { name: 'Letter meadow, 8 by 8' })).toBeVisible();
    expect(problems).toEqual([]);
  });
});
