import { expect, test } from '@playwright/test';
import { trackProblems } from './helpers';

/**
 * Firefly Lights, played rather than inspected.
 *
 * The engine already proves a one-press opening has a quieting pad. This file
 * is the seam: a child can tap that glowing firefly and darken the garden in
 * under fifteen seconds, with a finger, without hovering.
 */

test.describe('firefly lights', () => {
  test('the first glowing firefly quiets the garden in under 15 seconds', async ({ page }) => {
    const problems = trackProblems(page);
    await page.goto('/play/lights-out/');

    const started = Date.now();
    await expect(page.getByRole('status')).toHaveText('Tap the glowing firefly.');
    await page.locator('.pb-firefly-cell.is-opening').click();
    await expect(page.getByRole('heading', { name: 'The garden is quiet' })).toBeVisible();
    await expect(page.getByRole('status')).toHaveText('The garden is quiet.');
    expect(Date.now() - started).toBeLessThan(15_000);
    expect(problems).toEqual([]);
  });

  test('loads a five-by-five bed of fireflies', async ({ page }) => {
    const problems = trackProblems(page);
    await page.goto('/play/lights-out/');

    await expect(page.getByRole('heading', { name: 'Firefly Lights for kids' })).toBeVisible();
    await expect(page.getByRole('grid', { name: 'Fireflies, 5 by 5' })).toBeVisible();
    expect(problems).toEqual([]);
  });
});
