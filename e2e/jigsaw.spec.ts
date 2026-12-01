import { expect, test } from '@playwright/test';
import { trackProblems } from './helpers';

/**
 * Piece Garden, played rather than inspected.
 *
 * The engine already proves an opening cut is one swap. This file is the seam:
 * a child can tap the two glowing pieces and restore the picture in under
 * fifteen seconds, with a finger, without dragging.
 */

test.describe('piece garden', () => {
  test('the first two glowing pieces restore the picture in under 15 seconds', async ({ page }) => {
    const problems = trackProblems(page);
    await page.goto('/play/jigsaw/');

    const started = Date.now();
    await expect(page.getByRole('status')).toHaveText('Tap the glowing piece.');
    await page.locator('.pb-piece-slot.is-opening').click();
    await expect(page.getByRole('status')).toHaveText('Tap the glowing piece it belongs with.');
    await page.locator('.pb-piece-slot.is-opening').click();
    await expect(page.getByRole('heading', { name: 'The garden is whole' })).toBeVisible();
    await expect(page.getByRole('status')).toHaveText('The garden is whole.');
    expect(Date.now() - started).toBeLessThan(15_000);
    expect(problems).toEqual([]);
  });

  test('loads a three-by-three cut of the garden jar', async ({ page }) => {
    const problems = trackProblems(page);
    await page.goto('/play/jigsaw/');

    await expect(page.getByRole('heading', { name: 'Piece Garden for kids' })).toBeVisible();
    await expect(page.getByRole('grid', { name: 'Picture pieces, 3 by 3' })).toBeVisible();
    expect(problems).toEqual([]);
  });
});
