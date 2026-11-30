import { chromium, expect, test } from '@playwright/test';
import { trackProblems } from './helpers';

/**
 * Bloom Drop, played rather than inspected.
 *
 * The engine has its own tests: nothing escapes the jar, merges only combine
 * equals, ticks are deterministic. What only the browser can prove is the
 * seam — that drops appear, that one finger aims then drops, that the
 * keyboard still works, that the score moves when a merge happens, and that
 * the run ends with a panel you can restart from. Both render paths are
 * exercised: the DOM path on the default browser, the HTML-in-Canvas path
 * on a flagged Chromium.
 */

test.describe('bloom drop', () => {
  test('loads with a jar, a score and nothing in it', async ({ page }) => {
    const problems = trackProblems(page);
    await page.goto('/play/bloom/');

    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    await expect(page.locator('.pb-bloom__stage')).toBeVisible();
    await expect(page.getByText('Score')).toBeVisible();
    await expect(page.locator('.pb-bloom__over')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Drop into the jar' })).toBeEnabled();
    await expect(page.getByRole('status')).toHaveText('Tap the jar to drop an ant.');
    await expect(page.getByRole('img', { name: 'ant and ant make a bunny' })).toBeInViewport();
    await expect(page.locator('.pb-bloom__drop-cue')).toBeVisible();
    await expect(page.getByText('Arrow keys move. Space or Enter drops.')).toBeHidden();

    // Geometry, not just existence: this game shipped once with a stage that
    // rendered at 6×3px because an invalid CSS division collapsed the scale
    // expression, and every existence assertion passed. The jar must be
    // jar-shaped — wider than tall is wrong, and anything under 150px tall
    // cannot hold a moonflower. (Engine's jar is 340×440; the CSS caps at 1
    // so desktops show exactly that.)
    const box = await page.locator('.pb-bloom__stage').boundingBox();
    expect(box).not.toBeNull();
    expect(box!.height).toBeGreaterThan(150);
    expect(box!.height).toBeGreaterThan(box!.width);
    expect(box!.width / box!.height).toBeGreaterThan(0.6); // 340/440 ≈ 0.77, with margin
    expect(problems).toEqual([]);
  });

  test('a short phone still shows the recipe, the first drop, and the jar floor', async ({
    page,
  }, testInfo) => {
    const problems = trackProblems(page);
    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto('/play/bloom/');

    const recipe = page.getByRole('img', { name: 'ant and ant make a bunny' });
    const jar = page.getByRole('button', { name: 'Drop into the jar' });
    await expect(recipe).toBeInViewport({ ratio: 1 });
    await expect(page.locator('.pb-bloom__drop-cue')).toBeInViewport();

    if (testInfo.project.use.hasTouch) await jar.tap();
    else await jar.click();

    const ant = page.locator('.pb-bloom__dom-stage .pb-bloom__tier:not(.pb-bloom__tier--pending)').first();
    await expect(ant).toBeVisible();
    await expect
      .poll(async () => {
        const box = await ant.boundingBox();
        const stage = await page.locator('.pb-bloom__stage').boundingBox();
        if (!box || !stage) return 0;
        return (box.y + box.height / 2 - stage.y) / stage.height;
      })
      .toBeGreaterThan(0.7);
    await expect(ant).toBeInViewport({ ratio: 0.9 });
    await expect(recipe).toBeInViewport({ ratio: 1 });
    expect(problems).toEqual([]);
  });

  test('a drag released outside the jar still drops just one ant', async ({ page }) => {
    const problems = trackProblems(page);
    await page.goto('/play/bloom/');

    // The stage repaints every frame, which can defeat actionability checks.
    // One finger: press on the jar, slide off it, lift — capture still drops.
    const box = await page.locator('.pb-bloom__stage').boundingBox();
    expect(box).not.toBeNull();
    const cx = box!.x + box!.width / 2;
    const y = box!.y + 40;
    await page.mouse.move(cx, y);
    await page.mouse.down();
    await page.mouse.move(box!.x - 4, y);
    await page.mouse.up();
    await expect(page.getByRole('status')).toHaveText('Tap again to make a bunny.');
    const guide = page.locator('.pb-bloom__guide');
    await expect(guide).toBeVisible();
    expect(Number(await guide.locator('line').getAttribute('x1'))).toBeLessThan(140);
    expect(problems).toEqual([]);
  });

  test('an edge drop lands inside the painted jar, not on the flowers', async ({ page }) => {
    const problems = trackProblems(page);
    await page.goto('/play/bloom/');

    const box = await page.locator('.pb-bloom__stage').boundingBox();
    expect(box).not.toBeNull();
    // Aim as far left as the stage allows. The engine clamps to the painted
    // mouth; before this, the wall was the stage, so the creature settled on
    // the flowers beside the glass.
    await page.mouse.move(box!.x + 1, box!.y + 40);
    await page.mouse.down();
    await page.mouse.up();
    await page.waitForTimeout(1200);

    const bloom = page.locator('.pb-bloom__dom-stage .pb-bloom__tier').first();
    await expect(bloom).toBeVisible();
    const b = await bloom.boundingBox();
    expect(b).not.toBeNull();
    const cx = (b!.x + b!.width / 2 - box!.x) / box!.width;
    // 104/340 = 0.306 is the left lip of the mouth; a bloom centred left of
    // that is outside the glass.
    expect(cx).toBeGreaterThan(0.3);
    expect(cx).toBeLessThan(0.7);
    const cy = (b!.y + b!.height / 2 - box!.y) / box!.height;
    expect(cy).toBeGreaterThan(0.5); // it fell in, rather than sticking in the air
    expect(problems).toEqual([]);
  });

  test('keyboard can aim and drop (arrows and space)', async ({ page, browserName }) => {
    const problems = trackProblems(page);
    await page.goto('/play/bloom/');

    const exit = page.getByRole('button', { name: 'Garden' });
    const jar = page.getByRole('button', { name: 'Drop into the jar' });
    await exit.focus();
    await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab');
    await expect(jar).toBeFocused();
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('Space');
    await expect(page.getByRole('status')).toHaveText('Tap again to make a bunny.');
    expect(Number(await page.locator('.pb-bloom__guide line').getAttribute('x1'))).toBeLessThan(150);
    await page.keyboard.press('Enter');
    await expect(page.getByRole('status')).toHaveText('A bunny! Match two bunnies.');
    await expect(page.getByText('Arrow keys move. Space or Enter drops.')).toBeVisible();
    await exit.focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/$/);
    expect(problems).toEqual([]);
  });

  test('two taps on a phone grow a bunny within 15 seconds', async ({ page }, testInfo) => {
    const problems = trackProblems(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/play/bloom/');
    await expect(page.getByText('Arrow keys move. Space or Enter drops.')).toBeHidden();

    const jar = page.getByRole('button', { name: 'Drop into the jar' });
    const box = (await jar.boundingBox())!;
    expect(box.width).toBeGreaterThan(360);
    const tapAt = (fraction: number) => {
      const position = { x: box.width * fraction, y: box.height / 2 };
      return testInfo.project.use.hasTouch ? jar.tap({ position }) : jar.click({ position });
    };
    const started = Date.now();
    await tapAt(0.15);
    await tapAt(0.85);
    await expect(page.getByRole('status')).toHaveText('A bunny! Match two bunnies.', {
      timeout: 15_000,
    });
    await expect(page.getByText('You made a bunny!')).toBeVisible();
    expect(Date.now() - started).toBeLessThan(15_000);
    expect(problems).toEqual([]);
  });

  test('real merges make the cover bunny and introduce the next goal', async ({ page }, testInfo) => {
    const problems = trackProblems(page);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const door = page.locator('.pb-start').first();
    const coverBunny = door.locator('img.pb-cover__bunny');
    await expect(coverBunny).toBeVisible();
    const resultArt = await coverBunny.getAttribute('src');
    expect(resultArt).toBe('/art/bloom/creature-bunny.png');
    await door.click();

    const jar = page.getByRole('button', { name: 'Drop into the jar' });
    const tap = () => (testInfo.project.use.hasTouch ? jar.tap() : jar.click());
    await tap();
    await expect(page.locator('.pb-bloom__guide')).toBeVisible();
    await expect(page.locator('.pb-bloom__drop-cue')).toHaveCount(0);
    await expect(page.locator('.pb-bloom__score strong')).toHaveText('0');
    await tap();
    await expect(page.getByRole('status')).toHaveText('A bunny! Match two bunnies.');
    await expect(page.locator('.pb-bloom__score strong')).toHaveText('6');
    await expect(page.locator('.pb-bloom__guide')).toHaveCount(0);
    const friend = page.locator('.pb-bloom__dom-stage .pb-bloom__tier:not(.pb-bloom__tier--pending) img');
    await expect(friend).toHaveAttribute('src', resultArt!);
    const recipe = page.getByRole('img', { name: 'bunny and bunny make a sprout' });
    await expect(recipe).toBeInViewport({ ratio: 1 });
    await expect(recipe.locator('.pb-bloom__recipe-result')).toHaveAttribute('src', /creature-sprout\.png$/);
    await expect(page.locator('.pb-bloom__tier--pending img')).toHaveAttribute('src', resultArt!);
    await tap();
    await expect(page.getByRole('status')).toHaveText('A sprout! What grows next?');
    await expect(page.locator('.pb-bloom__score strong')).toHaveText('18');
    await expect(friend).toHaveAttribute('src', /creature-sprout\.png$/);
    await expect(page.getByRole('img', { name: 'sprout and sprout make a fox' })).toBeVisible();
    expect(problems).toEqual([]);
  });

  test('a missed bunny drop keeps the jar and the current goal', async ({ page }, testInfo) => {
    const problems = trackProblems(page);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/play/bloom/');
    const jar = page.getByRole('button', { name: 'Drop into the jar' });
    const box = (await jar.boundingBox())!;
    const tapAt = (fraction: number) => {
      const position = { x: box.width * fraction, y: box.height / 2 };
      return testInfo.project.use.hasTouch ? jar.tap({ position }) : jar.click({ position });
    };
    await tapAt(0.2);
    await tapAt(0.2);
    await expect(page.getByRole('img', { name: 'bunny and bunny make a sprout' })).toBeVisible();
    await tapAt(0.8);
    const bunnies = page.locator('.pb-bloom__dom-stage .pb-bloom__tier--1:not(.pb-bloom__tier--pending)');
    await expect(bunnies).toHaveCount(2);
    await expect
      .poll(async () => {
        const secondBunny = await bunnies.nth(1).boundingBox();
        return secondBunny ? (secondBunny.y - box.y) / box.height : 0;
      })
      .toBeGreaterThan(0.75);
    await expect(page.getByRole('img', { name: 'bunny and bunny make a sprout' })).toBeVisible();
    await expect(page.locator('.pb-bloom__score strong')).toHaveText('6');
    await expect(jar).toBeEnabled();
    expect(problems).toEqual([]);
  });

  // The canvas path needs Chromium launched with the API's flag; the mobile
  // project is WebKit, which cannot enable it — the DOM path above already
  // covers that engine, which is also its real-world path today.
  test('canvas path: flagged Chromium draws the jar through HTML-in-Canvas', async (// biome-ignore lint/correctness/noEmptyPattern: Playwright requires the first test argument to be a destructuring; this test wants no fixtures, only the TestInfo.
  {}, testInfo) => {
    test.skip(testInfo.project.name !== 'chromium', 'HTML-in-Canvas is Chromium-only behind its flag');
    const browser = await chromium.launch({ args: ['--enable-blink-features=CanvasDrawElement'] });
    // This test makes its own browser, so it inherits nothing from the config:
    // the origin has to be handed over by hand. Hard-coding one here is how it
    // spent months passing locally and failing against every other server,
    // including the deployed site the same suite is meant to smoke-test.
    const baseURL = testInfo.project.use.baseURL;
    const page = await browser.newPage({ baseURL });
    const problems = trackProblems(page);
    await page.goto('/play/bloom/');

    // The canvas layer mounts with its opt-in attribute; the DOM layer stands
    // down (hidden), and the game still plays through the canvas path.
    const canvas = page.locator('.pb-bloom__canvas');
    await expect(canvas).toHaveCount(1);
    await expect(canvas).toHaveAttribute('content', 'drawable');
    await expect(page.locator('.pb-bloom__dom-stage')).toBeHidden();

    const jar = page.getByRole('button', { name: 'Drop into the jar' });
    await jar.press('Space');
    await expect(page.locator('.pb-bloom__guide')).toBeVisible();
    await jar.press('Space');
    await expect(page.getByRole('img', { name: 'bunny and bunny make a sprout' })).toBeVisible();
    await jar.press('Space');
    await expect(page.locator('.pb-bloom__score strong')).toHaveText('18');
    expect(problems).toEqual([]);
    await browser.close();
  });
});
