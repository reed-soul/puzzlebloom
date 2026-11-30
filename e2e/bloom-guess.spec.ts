import { expect, test } from '@playwright/test';
import { trackProblems } from './helpers';

/**
 * Bloom Guess, played rather than inspected.
 *
 * The engine already proves a hit keeps petals. This file is the seam: a child
 * can tap the glowing letter of the hidden word in under fifteen seconds, with
 * a finger, without a keyboard.
 */

test.describe('bloom guess', () => {
  test('the first glowing letter blooms in under 15 seconds', async ({ page }) => {
    const problems = trackProblems(page);
    await page.goto('/play/bloom-guess/');

    const started = Date.now();
    await expect(page.getByRole('status')).toHaveText('Tap the glowing letter.');
    await page.locator('.pb-guess-key.is-opening').click();
    await expect(page.locator('.pb-guess__celebrate')).toContainText('A letter bloomed!');
    await expect(page.getByRole('status')).toHaveText('A letter bloomed!');
    expect(Date.now() - started).toBeLessThan(15_000);
    expect(problems).toEqual([]);
  });

  test('loads a hidden garden word and a letter pad', async ({ page }) => {
    const problems = trackProblems(page);
    await page.goto('/play/bloom-guess/');

    await expect(page.getByRole('heading', { name: 'Bloom Guess for kids' })).toBeVisible();
    await expect(page.getByRole('group', { name: 'Letters' })).toBeVisible();
    expect(problems).toEqual([]);
  });
});
