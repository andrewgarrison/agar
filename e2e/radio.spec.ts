import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';

import { expectNoA11yViolations } from './a11y';
import type { Measure } from './jelly';
import {
  boxOf,
  furthest,
  isMonotonic,
  patchContexts,
  settledJelly,
  stillCanvas,
  supportsWebGL2,
  trackJelly,
  webGLContexts,
} from './jelly';
import { tab } from './keyboard';

// The circle is 22px, and a cap of clear jelly glass sits on it, checked or
// not. It swells 1.5px past every side on keyboard focus.
const SIZE = 22;
const LIFT = 1.5;
// Glass jelly is faint (its body reads 36 to 60 alpha), so count fainter
// pixels as jelly, and measure how wide it's drawn.
const WIDTH: Measure = { of: 'extent', solid: 30 };
// Canvas 2D fills the glass flat, at about 31 alpha.
// How tall it's drawn: a squish flattens it.
const HEIGHT: Measure = { axis: 'y', of: 'extent', solid: 30 };
const FLAT: Measure = { of: 'extent', solid: 20 };
// The rim's antialiasing passes the cutoff too, about a pixel past each side.
const EDGE = 3;
// The fill's clip once the circle is checked: a circle round its corners.
const FULL = 'circle(75%)';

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

// The cap's width at rest, with the mouse away in the page's corner: the rim
// light turns to the cursor, which changes the edge pixels, so wait for it.
async function rest(page: Page, root: Locator): Promise<number> {
  await page.mouse.move(0, 0);
  await stillCanvas(root);
  const width = await settledJelly(root, WIDTH);
  return width;
}

async function hoverOver(page: Page, root: Locator): Promise<void> {
  const box = await boxOf(root);
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
}

// The cap at rest is the control's width, give or take its antialiased rim.
async function expectCapped(page: Page, root: Locator): Promise<void> {
  const width = await rest(page, root);
  expect(width).toBeGreaterThanOrEqual(SIZE - 1);
  expect(width).toBeLessThanOrEqual(SIZE + EDGE);
}

// Presses the control where the mouse is, samples the jelly while it's held,
// then drags off before letting go, so the press changes nothing.
async function pressAndDragOff(page: Page, root: Locator, measure: Measure): Promise<(number | null)[]> {
  await page.mouse.down();
  const path = await trackJelly(root, 30, measure);
  const box = await boxOf(root);
  await page.mouse.move(box.x + box.width / 2, box.y + box.height * 5);
  await page.mouse.up();
  return path;
}

function fillOf(root: Locator): Locator {
  return root.locator('.agar-radio-fill');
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
  test('caps every circle with glass, checked or not', async ({ page }) => {
    await open(page);
    await expectCapped(page, express(page));
    await expectCapped(page, standard(page));
  });

  test('checking wells grape up under the glass', async ({ page }) => {
    await open(page);
    const root = express(page);
    await expect(fillOf(root)).toHaveCSS('clip-path', 'circle(0px)');
    await root.click();
    await expect(root).toHaveAttribute('aria-checked', 'true');
    await expect(fillOf(root)).toHaveCSS('clip-path', FULL);
    // The accent, grape: light-dark(#7e22ce, #9333ea), in the default light theme.
    await expect(fillOf(root)).toHaveCSS('background-color', 'rgb(126, 34, 206)');
  });

  test('hovering keeps the cap the circle’s size', async ({ page }) => {
    await open(page);
    const root = express(page);
    const atRest = await rest(page, root);
    await hoverOver(page, root);
    await stillCanvas(root);
    // The lean and the rim light turning to the cursor move the edge pixels a
    // little; a swell would add 3px.
    expect(await settledJelly(root, WIDTH)).toBeLessThanOrEqual(atRest + LIFT);
  });

  test('keyboard focus swells the cap too', async ({ page }) => {
    await open(page);
    const root = standard(page);
    const atRest = await rest(page, root);
    await page.getByRole('link', { name: 'View as Markdown' }).focus();
    await tab(page);
    await expect(root).toBeFocused();
    await stillCanvas(root);
    expect(await settledJelly(root, WIDTH)).toBeGreaterThan(atRest + LIFT);
  });

  test('pressing squishes the cap inside the circle', async ({ page }) => {
    await open(page);
    const root = standard(page);
    const atRest = await rest(page, root);
    await hoverOver(page, root);
    await stillCanvas(root);
    const width = await pressAndDragOff(page, root, WIDTH);
    // As on hover, the lean and the rim light move the edge pixels a little.
    expect(furthest(width)).toBeLessThanOrEqual(atRest + LIFT);
  });

  test('pressing squishes the cap flatter, and letting go off it springs back', async ({ page }) => {
    await open(page);
    const root = standard(page);
    await hoverOver(page, root);
    await stillCanvas(root);
    const tall = await settledJelly(root, HEIGHT);
    const height = await pressAndDragOff(page, root, HEIGHT);
    expect(Math.min(...height.map(Number))).toBeLessThan(tall - 1.5);
    await expect(root).toHaveAttribute('aria-checked', 'true');
  });
});

test.describe('radio jelly drawing', () => {
  test('every surface shares one WebGL context', async ({ page }) => {
    await patchContexts(page);
    await open(page);
    await expect(page.locator('[data-jelly="ready"]')).toHaveCount(6);
    // The shared renderer makes its context on the first draw, not at mount.
    await settledJelly(standard(page), WIDTH);
    const made = await webGLContexts(page);
    // One shared context, or none where the browser has no WebGL2 (Canvas 2D draws instead).
    expect(made).toBe(Number(await supportsWebGL2(page)));
  });

  test('swells on focus without overshooting under reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page);
    const root = standard(page);
    const atRest = await rest(page, root);
    await page.getByRole('link', { name: 'View as Markdown' }).focus();
    await tab(page);
    const path = await trackJelly(root, 40, WIDTH);
    // Critically damped: it only ever grows, and never past the swell.
    expect(isMonotonic(path, 0.5)).toBe(true);
    expect(furthest(path)).toBeLessThanOrEqual(atRest + 2 * LIFT + 0.5);
  });

  test('falls back to Canvas 2D without WebGL', async ({ page }) => {
    await patchContexts(page, ['webgl2', 'webgl']);
    await open(page);
    const width = await settledJelly(standard(page), FLAT);
    expect(width).toBeGreaterThanOrEqual(SIZE - 1);
    expect(width).toBeLessThanOrEqual(SIZE + EDGE);
    expect(await webGLContexts(page)).toBe(0);
  });

  test('fills the circle with plain colour when nothing can draw', async ({ page }) => {
    await patchContexts(page, ['2d', 'webgl2', 'webgl']);
    await page.goto('/radio');
    const root = express(page);
    await root.click();
    await expect(root).toHaveAttribute('aria-checked', 'true');
    await expect(root).not.toHaveAttribute('data-jelly');
    await expect(fillOf(root)).toHaveCSS('clip-path', FULL);
    await expect(fillOf(root)).toHaveCSS('background-color', 'rgb(126, 34, 206)');
  });

  test('matches the visual baseline @visual', async ({ page }, info) => {
    test.skip(info.project.name !== 'chromium', 'Visual baselines are Chromium-only for now.');
    test.skip(process.platform !== 'linux', 'Visual baselines are rendered on Linux in CI.');
    await open(page);
    await page.mouse.move(0, 0);
    const roots = await page.locator('.agar-radio[data-jelly="ready"]').all();
    await Promise.all(
      roots.map(async (root) => {
        await stillCanvas(root);
      }),
    );
    await expect(page.locator('section').first()).toHaveScreenshot('radio-examples.png');
  });
});
