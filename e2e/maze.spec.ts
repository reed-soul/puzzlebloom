import { expect, test } from '@playwright/test';
import { trackProblems } from './helpers';

/**
 * Maze Path, played rather than inspected.
 *
 * The engine already proves a hint is a legal first step. This file is the
 * seam: a child can see that square glow and take it in under fifteen seconds,
 * with a finger, without a keyboard.
 */

test.describe('maze path', () => {
  test('the first glowing square takes a step in under 15 seconds', async ({ page }) => {
    const problems = trackProblems(page);
    await page.goto('/play/maze/');

    const started = Date.now();
    await expect(page.getByRole('status')).toHaveText('Tap the glowing square.');
    await expect(page.locator('.pb-maze-cell.is-opening')).toBeVisible();
    await page.locator('.pb-maze-cell.is-opening').click();
    await expect(page.locator('.pb-maze__celebrate')).toContainText('You took a step!');
    await expect(page.getByRole('status')).toHaveText('You took a step!');
    expect(Date.now() - started).toBeLessThan(15_000);
    expect(problems).toEqual([]);
  });

  test('loads an eight-by-eight garden with a walk pad', async ({ page }) => {
    const problems = trackProblems(page);
    await page.goto('/play/maze/');

    await expect(page.getByRole('heading', { name: 'Maze Path for kids' })).toBeVisible();
    await expect(page.getByRole('grid', { name: 'Garden maze, 8 by 8' })).toBeVisible();
    await expect(page.getByRole('group', { name: 'Walk' })).toBeVisible();
    expect(problems).toEqual([]);
  });
});
