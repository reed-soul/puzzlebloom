import { expect, test } from '@playwright/test';
import { trackProblems } from './helpers';

/**
 * Echo Bloom, played rather than inspected.
 *
 * The engine already proves a matching copy grows the bloom. This file is the
 * seam: after the first friend lights up, a child can tap that same glow in
 * under fifteen seconds, with a finger, without hovering.
 */

test.describe('echo bloom', () => {
  test('the first glowing friend is copied in under 15 seconds', async ({ page }) => {
    const problems = trackProblems(page);
    await page.goto('/play/simon/');

    const started = Date.now();
    await expect(page.getByRole('status')).toHaveText('Watch the friend light up.');
    await expect(page.getByRole('status')).toHaveText('Tap the glowing friend.');
    await page.locator('.pb-echo-pad.is-opening').click();
    await expect(page.locator('.pb-echo__celebrate')).toContainText('You copied it!');
    await expect(page.getByRole('status')).toHaveText('You copied it!');
    expect(Date.now() - started).toBeLessThan(15_000);
    expect(problems).toEqual([]);
  });

  test('loads four blooms', async ({ page }) => {
    const problems = trackProblems(page);
    await page.goto('/play/simon/');

    await expect(page.getByRole('heading', { name: 'Echo Bloom for kids' })).toBeVisible();
    await expect(page.getByRole('group', { name: 'Four blooms' })).toBeVisible();
    expect(problems).toEqual([]);
  });
});
