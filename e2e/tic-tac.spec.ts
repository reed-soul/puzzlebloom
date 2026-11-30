import { expect, test } from '@playwright/test';
import { trackProblems } from './helpers';

/**
 * Tri-marks, played rather than inspected.
 *
 * The engine already proves three in a line. This file is the seam: a child
 * can tap the glowing centre square and plant a sprout in under fifteen
 * seconds, with a finger, without hovering.
 */

test.describe('tri-marks', () => {
  test('the first glowing mark plants a sprout in under 15 seconds', async ({ page }) => {
    const problems = trackProblems(page);
    await page.goto('/play/tic-tac/');

    const started = Date.now();
    await expect(page.getByRole('status')).toHaveText('Tap the glowing square.');
    await page.locator('.pb-tri-cell.is-opening').click();
    await expect(page.locator('.pb-tri__celebrate')).toContainText('You planted a sprout!');
    await expect(page.getByRole('status')).toHaveText('You planted a sprout!');
    expect(Date.now() - started).toBeLessThan(15_000);
    expect(problems).toEqual([]);
  });

  test('loads a three-by-three garden of empty squares', async ({ page }) => {
    const problems = trackProblems(page);
    await page.goto('/play/tic-tac/');

    await expect(page.getByRole('heading', { name: 'Tri-marks for kids' })).toBeVisible();
    await expect(page.getByRole('grid', { name: 'Tri-marks, three by three' })).toBeVisible();
    expect(problems).toEqual([]);
  });
});
