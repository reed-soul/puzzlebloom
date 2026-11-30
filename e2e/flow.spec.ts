import { expect, type Locator, type Page, test } from '@playwright/test';
import { trackProblems } from './helpers';

function getBoard(page: Page, size: number): Locator {
  return page.getByRole('group', { name: `Colour paths, ${size} by ${size}` });
}

function getSquare(board: Locator, size: number, cell: number): Locator {
  const row = Math.floor(cell / size) + 1;
  const column = (cell % size) + 1;
  return board.getByRole('button', { name: new RegExp(`^Row ${row}, column ${column}:`) });
}

async function drawPath(page: Page, size: number, route: readonly number[]): Promise<void> {
  const board = getBoard(page, size);
  await board.scrollIntoViewIfNeeded();
  const trail = await Promise.all(
    route.map(async (cell) => {
      const box = await getSquare(board, size, cell).boundingBox();
      if (!box) throw new Error(`Square ${cell} is not visible on the ${size}×${size} board`);
      return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
    }),
  );

  const [start, ...steps] = trail;
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  for (const step of steps) {
    await page.mouse.move(step.x, step.y);
  }
  await page.mouse.up();
}

test.describe('flow paths', () => {
  test('one guided drag connects the first pair, then the player routes around it in the next puzzle', async ({
    page,
  }) => {
    const problems = trackProblems(page);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/play/flow/');

    const status = page.locator('.pb-flow').getByRole('status');
    const next = page.getByRole('button', { name: 'Next puzzle' });
    const starter = getBoard(page, 3);
    await expect(starter.locator('.pb-flow-trail')).toBeVisible();
    await expect(starter.locator('.pb-flow-cell.is-opening')).toHaveCount(1);
    await expect(starter.getByRole('button', { name: /leaf/i })).toHaveCount(2);
    await expect(status).toHaveText('Tap the glowing leaf.');
    await expect(status).not.toHaveText('Path connected!');

    await drawPath(page, 3, [3, 5]);
    await expect(getSquare(starter, 3, 5)).toHaveAccessibleName(/leaf.*connected/i);
    await expect(status).toContainText('Path connected!');
    await expect(page.locator('.pb-flow__celebrate')).toContainText('Path connected!');
    await expect(starter).toBeVisible();
    await next.click();

    const routing = getBoard(page, 4);
    await expect(routing).toBeVisible();
    await expect(routing.locator('.pb-flow-trail')).toBeHidden();
    await expect(routing.getByRole('button', { name: /sun/i })).toHaveCount(2);
    await drawPath(page, 4, [4, 5, 6]);
    await expect(status).toContainText('1 of 2 paths connected.');

    await drawPath(page, 4, [1, 9]);
    await expect(status).toContainText('Go around the other path.');
    await expect(getSquare(routing, 4, 6)).toHaveAccessibleName(/leaf.*connected/i);

    await drawPath(page, 4, [1, 2, 3]);
    await expect(status).toContainText('1 of 2 paths connected.');
    await drawPath(page, 4, [3, 7, 11, 10, 9]);
    await expect(status).toContainText('All paths connected!');
    await next.click();
    await expect(getBoard(page, 5)).toBeVisible();
    expect(problems).toEqual([]);
  });

  test('classic puzzles stay available and require the whole board to be filled', async ({ page }) => {
    const problems = trackProblems(page);
    await page.goto('/play/flow/');

    const picker = page.getByRole('combobox', { name: 'Puzzle' });
    await expect(picker.getByRole('option')).toHaveCount(6);
    await picker.selectOption('4');
    await expect(getBoard(page, 5)).toBeVisible();

    await drawPath(page, 5, [0, 5, 10, 15, 20, 21, 22]);
    await drawPath(page, 5, [1, 6]);
    await drawPath(page, 5, [11, 12, 13, 14, 19, 18, 17, 16]);
    await drawPath(page, 5, [23, 24]);

    const status = page.locator('.pb-flow').getByRole('status');
    await expect(status).toContainText('Now fill the empty squares.');
    await drawPath(page, 5, [1, 2, 3, 4, 9, 8, 7, 6]);
    await expect(status).toContainText('All paths connected!');
    await page.getByRole('button', { name: 'Next puzzle' }).click();
    await expect(getBoard(page, 6)).toBeVisible();
    expect(problems).toEqual([]);
  });

  test('the first connection fits a phone screen and can be tapped a square at a time', async ({
    page,
  }, testInfo) => {
    const problems = trackProblems(page);
    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto('/play/flow/');

    const board = getBoard(page, 3);
    const started = Date.now();
    await expect(board).toBeInViewport({ ratio: 1 });
    await expect(board.locator('.pb-flow-trail')).toBeInViewport();
    await expect(page.locator('.pb-flow').getByRole('status')).toHaveText('Tap the glowing leaf.');
    for (const cell of [3, 4, 5]) {
      const square = getSquare(board, 3, cell);
      if (testInfo.project.use.hasTouch) await square.tap();
      else await square.click();
    }
    await expect(page.locator('.pb-flow').getByRole('status')).toContainText('Path connected!');
    await expect(page.locator('.pb-flow__celebrate')).toContainText('Path connected!');
    await expect(page.getByRole('button', { name: 'Next puzzle' })).toBeInViewport();
    expect(Date.now() - started).toBeLessThan(15_000);
    expect(problems).toEqual([]);
  });

  test('the same path can be drawn by moving keyboard focus and activating squares', async ({ page }) => {
    await page.goto('/play/flow/');

    const board = getBoard(page, 3);
    await getSquare(board, 3, 3).focus();
    await page.keyboard.press('Enter');
    await page.keyboard.press('ArrowRight');
    await expect(getSquare(board, 3, 4)).toBeFocused();
    await page.keyboard.press('Space');
    await page.keyboard.press('ArrowRight');
    await expect(getSquare(board, 3, 5)).toBeFocused();
    await page.keyboard.press('Enter');

    await expect(page.locator('.pb-flow').getByRole('status')).toContainText('Path connected!');
  });
});
