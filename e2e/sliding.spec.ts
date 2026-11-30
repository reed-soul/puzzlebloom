import { expect, test } from '@playwright/test';
import { trackProblems } from './helpers';

/**
 * Sliding Garden, played rather than inspected.
 *
 * The engine already proves every scramble is a walk from the picture. This
 * file is the seam: a child can see a glowing neighbour of the empty square
 * and slide it in under fifteen seconds, without hovering or a keyboard.
 */

test.describe('sliding garden', () => {
  test('the first glowing tile slides in under 15 seconds', async ({ page }) => {
    const problems = trackProblems(page);
    await page.goto('/play/sliding/');

    const started = Date.now();
    await expect(page.getByRole('status')).toHaveText('Tap a glowing tile.');
    const glowing = page.locator('.pb-slide-cell.is-opening');
    await expect(glowing.first()).toBeVisible();
    await glowing.first().click();
    await expect(page.locator('.pb-slide__celebrate')).toContainText('The tile slid!');
    await expect(page.getByRole('status')).toHaveText('The tile slid!');
    expect(Date.now() - started).toBeLessThan(15_000);
    expect(problems).toEqual([]);
  });

  test('loads a three-by-three board with an empty square', async ({ page }) => {
    const problems = trackProblems(page);
    await page.goto('/play/sliding/');

    await expect(page.getByRole('heading', { name: 'Sliding Garden for kids' })).toBeVisible();
    await expect(page.getByRole('grid', { name: 'Sliding puzzle, 3 by 3' })).toBeVisible();
    await expect(page.getByRole('gridcell', { name: 'Empty square' })).toHaveCount(1);
    expect(problems).toEqual([]);
  });
});
