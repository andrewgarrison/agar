import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';

import { expectNoA11yViolations } from './a11y';
import {
  boxOf,
  furthest,
  gap,
  isMonotonic,
  patchContexts,
  settledJelly,
  supportsWebGL2,
  trackJelly,
  webGLContexts,
} from './jelly';
import { tab } from './keyboard';

// The circle is 20px, border and all, and the jelly fills it when checked.
const CIRCLE = 20;
// How wide the jelly is drawn, in px: the grape fill is opaque, and its
// shadow is faint.
const EXTENT = { of: 'extent' } as const;

function radio(page: Page, name: string): Locator {
  return page.getByRole('radio', { name });
}

function standard(page: Page): Locator {
  return radio(page, 'Standard (5 to 7 days)');
}

function express(page: Page): Locator {
  return radio(page, 'Express (2 days)');
}

async function open(page: Page): Promise<void> {
  await page.goto('/radio');
  await expect(standard(page)).toHaveAttribute('data-jelly', 'ready');
}

// True when no jelly is drawn on the radio for a few frames.
async function isEmpty(root: Locator): Promise<boolean> {
  const path = await trackJelly(root, 5, EXTENT);
  return path.every((each) => each === null);
}

async function becomesEmpty(root: Locator): Promise<void> {
  await expect
    .poll(async () => {
      const empty = await isEmpty(root);
      return empty;
    })
    .toBe(true);
}

// Presses the middle of the circle, samples the jelly while it's held, then
// drags off before letting go, so the press changes nothing.
async function pressAndDragOff(page: Page, root: Locator): Promise<(number | null)[]> {
  const box = await boxOf(root);
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  const path = await trackJelly(root, 30, EXTENT);
  await page.mouse.move(box.x + box.width / 2, box.y + box.height * 5);
  await page.mouse.up();
  return path;
}

test.describe('radio', () => {
  test('has no accessibility violations', async ({ page }) => {
    await open(page);
    await expectNoA11yViolations(page);
  });

  test('Tab lands on the checked radio, and arrow keys move the choice', async ({ page }) => {
    await open(page);
    await page.getByRole('link', { name: 'View as Markdown' }).focus();
    await tab(page);
    await expect(standard(page)).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(express(page)).toBeFocused();
    await expect(express(page)).toHaveAttribute('aria-checked', 'true');
    await expect(standard(page)).toHaveAttribute('aria-checked', 'false');
    await page.keyboard.press('ArrowUp');
    await expect(standard(page)).toHaveAttribute('aria-checked', 'true');
  });

  test('Tab leaves after one stop, and arrow keys skip a disabled radio', async ({ page }) => {
    await open(page);
    await standard(page).focus();
    await tab(page);
    // Nothing is checked in the plan group, so Tab enters on its first radio.
    const hobby = radio(page, 'Hobby');
    await expect(hobby).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await expect(hobby).toBeFocused();
    await expect(hobby).toHaveAttribute('aria-checked', 'true');
  });
});

test.describe('radio jelly', () => {
  test('fills the checked radio, and none is drawn in the others', async ({ page }) => {
    await open(page);
    const full = await settledJelly(standard(page), EXTENT);
    expect(gap(full, CIRCLE)).toBeLessThan(1);
    expect(await isEmpty(express(page))).toBe(true);
  });

  test('choosing another radio pops its jelly out of a drop as the last one shrinks away', async ({ page }) => {
    await open(page);
    const root = express(page);
    await settledJelly(standard(page), EXTENT);
    // The drop is drawn in the click's own task, so it's caught at any frame rate.
    const path = await trackJelly(root, 60, { ...EXTENT, press: await root.elementHandle(), atPress: 'data-checked' });
    await expect(root).toHaveAttribute('aria-checked', 'true');
    expect(path[0]).toBeLessThan(CIRCLE - 4);
    expect(furthest(path)).toBeGreaterThan(CIRCLE + 1);
    expect(gap(await settledJelly(root, EXTENT), CIRCLE)).toBeLessThan(1);
    await becomesEmpty(standard(page));
  });

  test('pressing an empty radio wells up a bead, and letting go off it takes the bead back', async ({ page }) => {
    await open(page);
    const root = express(page);
    const path = await pressAndDragOff(page, root);
    expect(furthest(path)).toBeGreaterThan(CIRCLE / 3);
    expect(furthest(path)).toBeLessThan(CIRCLE - 2);
    await expect(root).toHaveAttribute('aria-checked', 'false');
    await becomesEmpty(root);
  });

  test('pressing the checked radio squishes it, and letting go off it springs back', async ({ page }) => {
    await open(page);
    const root = standard(page);
    await settledJelly(root, EXTENT);
    const path = await pressAndDragOff(page, root);
    expect(furthest(path)).toBeGreaterThan(CIRCLE + 1.5);
    await expect(root).toHaveAttribute('aria-checked', 'true');
    expect(gap(await settledJelly(root, EXTENT), CIRCLE)).toBeLessThan(1);
  });

  test('every surface shares one WebGL context', async ({ page }) => {
    await patchContexts(page);
    await open(page);
    await expect(page.locator('[data-jelly="ready"]')).toHaveCount(6);
    // The shared renderer makes its context on the first draw, not at mount.
    await settledJelly(standard(page), EXTENT);
    const made = await webGLContexts(page);
    // One shared context, or none where the browser has no WebGL2 (Canvas 2D draws instead).
    expect(made).toBe(Number(await supportsWebGL2(page)));
  });

  test('fills the circle without overshooting under reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page);
    const root = express(page);
    const path = await trackJelly(root, 60, { ...EXTENT, press: await root.elementHandle() });
    // Critically damped: it only ever grows, and never past the circle.
    expect(isMonotonic(path, 0.5)).toBe(true);
    expect(furthest(path)).toBeLessThanOrEqual(CIRCLE + 0.5);
    expect(gap(await settledJelly(root, EXTENT), CIRCLE)).toBeLessThan(1);
  });

  test('falls back to Canvas 2D without WebGL', async ({ page }) => {
    await patchContexts(page, ['webgl2', 'webgl']);
    await open(page);
    const root = express(page);
    await root.click();
    expect(gap(await settledJelly(root, EXTENT), CIRCLE)).toBeLessThan(1);
    expect(await webGLContexts(page)).toBe(0);
  });

  test('fills the circle with plain colour when nothing can draw', async ({ page }) => {
    await patchContexts(page, ['2d', 'webgl2', 'webgl']);
    await page.goto('/radio');
    const root = express(page);
    await root.click();
    await expect(root).toHaveAttribute('aria-checked', 'true');
    await expect(root).not.toHaveAttribute('data-jelly');
    // The accent, grape: light-dark(#7e22ce, #9333ea), in the default light theme.
    await expect(root).toHaveCSS('background-color', 'rgb(126, 34, 206)');
  });

  test('matches the visual baseline @visual', async ({ page }, info) => {
    test.skip(info.project.name !== 'chromium', 'Visual baselines are Chromium-only for now.');
    test.skip(process.platform !== 'linux', 'Visual baselines are rendered on Linux in CI.');
    await open(page);
    await settledJelly(standard(page), EXTENT);
    await expect(page.locator('section').first()).toHaveScreenshot('radio-examples.png');
  });
});
