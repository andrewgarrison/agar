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

// The box is 20px, border and all, and the jelly fills it when checked.
const BOX = 20;
// How wide the jelly is drawn, in px: the grape fill is opaque, and its
// shadow is faint.
const EXTENT = { of: 'extent' } as const;

function terms(page: Page): Locator {
  return page.getByRole('checkbox', { name: 'Accept the terms' });
}

function digest(page: Page): Locator {
  return page.getByRole('checkbox', { name: 'Email me the weekly digest' });
}

async function open(page: Page): Promise<void> {
  await page.goto('/checkbox');
  await expect(terms(page)).toHaveAttribute('data-jelly', 'ready');
}

// True when no jelly is drawn on the checkbox for a few frames.
async function isEmpty(root: Locator): Promise<boolean> {
  const path = await trackJelly(root, 5, EXTENT);
  return path.every((each) => each === null);
}

// Presses the middle of the box, samples the jelly while it's held, then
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

test.describe('checkbox', () => {
  test('has no accessibility violations', async ({ page }) => {
    await open(page);
    await expectNoA11yViolations(page);
  });

  test('Space toggles it and Enter never does', async ({ page }) => {
    await open(page);
    await page.getByRole('link', { name: 'View as Markdown' }).focus();
    await tab(page);
    await expect(terms(page)).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(terms(page)).toHaveAttribute('aria-checked', 'false');
    await page.keyboard.press('Space');
    await expect(terms(page)).toHaveAttribute('aria-checked', 'true');
  });

  test('Tab skips a disabled checkbox', async ({ page }) => {
    await open(page);
    await digest(page).focus();
    await tab(page);
    await expect(page.getByRole('checkbox', { name: 'All toppings' })).toBeFocused();
  });

  test('the parent is mixed in between, and checks every topping', async ({ page }) => {
    await open(page);
    const parent = page.getByRole('checkbox', { name: 'All toppings' });
    await expect(parent).toHaveAttribute('aria-checked', 'mixed');
    await parent.click();
    await expect(parent).toHaveAttribute('aria-checked', 'true');
    await expect(page.getByRole('checkbox', { name: 'Olives' })).toHaveAttribute('aria-checked', 'true');
  });
});

test.describe('checkbox jelly', () => {
  test('fills a checked box, and none is drawn in an empty one', async ({ page }) => {
    await open(page);
    const full = await settledJelly(digest(page), EXTENT);
    expect(gap(full, BOX)).toBeLessThan(1);
    expect(await isEmpty(terms(page))).toBe(true);
  });

  test('checking pops the jelly out of a drop, past the box, and it settles on the box', async ({ page }) => {
    await open(page);
    const root = terms(page);
    // The drop is drawn in the click's own task, so it's caught at any frame rate.
    const path = await trackJelly(root, 60, { ...EXTENT, press: await root.elementHandle(), atPress: 'data-checked' });
    await expect(root).toHaveAttribute('aria-checked', 'true');
    expect(path[0]).toBeLessThan(BOX - 4);
    expect(furthest(path)).toBeGreaterThan(BOX + 1);
    expect(gap(await settledJelly(root, EXTENT), BOX)).toBeLessThan(1);
  });

  test('unchecking shrinks the jelly away', async ({ page }) => {
    await open(page);
    const root = digest(page);
    await settledJelly(root, EXTENT);
    await root.click();
    await expect(root).toHaveAttribute('aria-checked', 'false');
    await expect
      .poll(async () => {
        const empty = await isEmpty(root);
        return empty;
      })
      .toBe(true);
  });

  test('pressing an empty box wells up a bead, and letting go off it takes the bead back', async ({ page }) => {
    await open(page);
    const root = terms(page);
    const path = await pressAndDragOff(page, root);
    expect(furthest(path)).toBeGreaterThan(BOX / 3);
    expect(furthest(path)).toBeLessThan(BOX - 2);
    await expect(root).toHaveAttribute('aria-checked', 'false');
    await expect
      .poll(async () => {
        const empty = await isEmpty(root);
        return empty;
      })
      .toBe(true);
  });

  test('pressing a full box squishes it, and letting go off it springs back', async ({ page }) => {
    await open(page);
    const root = digest(page);
    await settledJelly(root, EXTENT);
    const path = await pressAndDragOff(page, root);
    expect(furthest(path)).toBeGreaterThan(BOX + 1.5);
    await expect(root).toHaveAttribute('aria-checked', 'true');
    expect(gap(await settledJelly(root, EXTENT), BOX)).toBeLessThan(1);
  });

  test('every surface shares one WebGL context', async ({ page }) => {
    await patchContexts(page);
    await open(page);
    await expect(page.locator('[data-jelly="ready"]')).toHaveCount(7);
    // The shared renderer makes its context on the first draw, not at mount.
    await settledJelly(digest(page), EXTENT);
    const made = await webGLContexts(page);
    // One shared context, or none where the browser has no WebGL2 (Canvas 2D draws instead).
    expect(made).toBe(Number(await supportsWebGL2(page)));
  });

  test('fills the box without overshooting under reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page);
    const root = terms(page);
    const path = await trackJelly(root, 60, { ...EXTENT, press: await root.elementHandle() });
    // Critically damped: it only ever grows, and never past the box.
    expect(isMonotonic(path, 0.5)).toBe(true);
    expect(furthest(path)).toBeLessThanOrEqual(BOX + 0.5);
    expect(gap(await settledJelly(root, EXTENT), BOX)).toBeLessThan(1);
  });

  test('falls back to Canvas 2D without WebGL', async ({ page }) => {
    await patchContexts(page, ['webgl2', 'webgl']);
    await open(page);
    const root = terms(page);
    await root.click();
    expect(gap(await settledJelly(root, EXTENT), BOX)).toBeLessThan(1);
    expect(await webGLContexts(page)).toBe(0);
  });

  test('fills the box with plain colour when nothing can draw', async ({ page }) => {
    await patchContexts(page, ['2d', 'webgl2', 'webgl']);
    await page.goto('/checkbox');
    const root = terms(page);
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
    const full = await page.locator('.agar-checkbox:is([data-checked], [data-indeterminate])').all();
    await Promise.all(
      full.map(async (root) => {
        await settledJelly(root, EXTENT);
      }),
    );
    await expect(page.locator('section').first()).toHaveScreenshot('checkbox-examples.png');
  });
});
