import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';

import { expectNoA11yViolations } from './a11y';
import type { Measure } from './jelly';
import { boxOf, isMonotonic, patchContexts, settledJelly, supportsWebGL2, trackJelly, webGLContexts } from './jelly';
import { tab } from './keyboard';

// Measures down the panel. The glass fades in, so count fainter pixels too.
const DOWN: Measure = { axis: 'y', solid: 24 };
// The highlight is translucent tint, like the tabs' indicator.
const HIGHLIGHT: Measure = { axis: 'y', solid: 24 };
// The stylesheet holds a closing list this long while the jelly tucks back.
const EXIT_MS = 360;

function trigger(page: Page, name = 'Jelly'): Locator {
  return page.getByRole('combobox', { name });
}

function list(page: Page, name = 'Jelly'): Locator {
  return page.getByRole('listbox', { name });
}

// Each demo's list, in page order. The list is hidden until it opens, so
// find it by class, not role. Its first canvas is the panel's.
const ORDER = ['Jelly', 'Flavour', 'Material'];

function content(page: Page, name = 'Jelly'): Locator {
  return page.locator('.agar-select-content').nth(ORDER.indexOf(name));
}

// The options' own box: its first canvas is the highlight's.
function options(page: Page, name = 'Jelly'): Locator {
  return content(page, name).locator('.agar-select-list');
}

async function open(page: Page): Promise<void> {
  await page.goto('/select');
  await expect(page.locator('.agar-select-content').first()).toHaveAttribute('data-jelly', 'ready');
}

/** The option's centre, in CSS px down from the top of the options' box (where the highlight measures from). */
async function optionCentre(option: Locator): Promise<number> {
  const centre = await option.evaluate((element: HTMLElement) => element.offsetTop + element.offsetHeight / 2);
  return centre;
}

/** The trigger's bottom edge, where the jelly drips from, in CSS px down from the list's top edge. */
async function triggerEdge(page: Page): Promise<number> {
  const [from, box] = [await boxOf(trigger(page)), await boxOf(list(page))];
  return from.y + from.height - box.y;
}

/** True when some frame is on the way from one place to another, clear of both. */
function between(path: readonly number[], from: number, to: number): boolean {
  return path.some((at) => at > from + 4 && at < to - 4);
}

/** The frames where something was drawn. */
function drawn(path: readonly (number | null)[]): number[] {
  return path.filter((each) => each !== null);
}

/** Opens the list in the same task that starts sampling, so the first frame is caught. */
async function openAndTrack(page: Page, frames: number): Promise<number[]> {
  const press = await trigger(page).elementHandle();
  return drawn(await trackJelly(content(page), frames, { ...DOWN, press }));
}

/** Where the highlight settles, in the options' box. */
async function settledHighlight(page: Page, name = 'Jelly'): Promise<number> {
  const at = await settledJelly(options(page, name), HIGHLIGHT);
  return at;
}

/** Presses a key in the same task that starts sampling the highlight. */
async function pressAndTrack(page: Page, key: string, frames: number): Promise<number[]> {
  return drawn(await trackJelly(options(page), frames, { ...HIGHLIGHT, key }));
}

/** Chooses the highlighted option with Enter, and returns how long the list stayed on the page after. */
async function chooseAndTime(page: Page): Promise<number> {
  const elapsed = await list(page).evaluate(async (panel) => {
    const started = performance.now();
    document.activeElement?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    const wait = async (): Promise<number> => {
      const style = getComputedStyle(panel);
      if (style.display === 'none' || style.visibility === 'hidden') {
        return performance.now() - started;
      }
      const { promise, resolve } = Promise.withResolvers<number>();
      requestAnimationFrame(resolve);
      await promise;
      return wait();
    };
    const shown = await wait();
    return shown;
  });
  return elapsed;
}

test.describe('select', () => {
  test('has no accessibility violations while closed', async ({ page }) => {
    await open(page);
    await expectNoA11yViolations(page);
  });

  test('has no accessibility violations while open', async ({ page }) => {
    await open(page);
    await trigger(page).click();
    await expect(list(page)).toBeVisible();
    await expectNoA11yViolations(page);
  });

  test('opens from the keyboard onto the selected option', async ({ page }) => {
    await open(page);
    await page.getByRole('link', { name: 'View as Markdown' }).focus();
    await tab(page);
    await expect(trigger(page)).toBeFocused();
    await expect(trigger(page)).toHaveText('Grape');
    await page.keyboard.press('Enter');
    await expect(list(page)).toBeVisible();
    await expect(trigger(page)).toHaveAttribute('aria-expanded', 'true');
    await expect(list(page).getByRole('option', { name: 'Grape' })).toBeFocused();
  });

  test('chooses with the arrow keys and Enter, and returns focus to the trigger', async ({ page }) => {
    await open(page);
    await trigger(page).focus();
    await page.keyboard.press('Enter');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await expect(list(page)).toBeHidden();
    await expect(trigger(page)).toHaveText('Strawberry');
    await expect(trigger(page)).toBeFocused();
  });

  test('skips a disabled option', async ({ page }) => {
    await open(page);
    await trigger(page).click();
    await expect(list(page).getByRole('option', { name: 'Grape' })).toBeFocused();
    await page.keyboard.press('End');
    await page.keyboard.press('ArrowUp');
    await expect(list(page).getByRole('option', { name: 'Lime' })).toBeFocused();
  });

  test('Escape closes it without changing the value', async ({ page }) => {
    await open(page);
    await trigger(page).focus();
    await page.keyboard.press('Space');
    await expect(list(page)).toBeVisible();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Escape');
    await expect(list(page)).toBeHidden();
    await expect(trigger(page)).toHaveText('Grape');
    await expect(trigger(page)).toBeFocused();
  });

  test('a click on an option chooses it, and an outside press closes it', async ({ page }) => {
    await open(page);
    await trigger(page).click();
    await list(page).getByRole('option', { name: 'Peach' }).click();
    await expect(trigger(page)).toHaveText('Peach');
    await trigger(page).click();
    await expect(list(page)).toBeVisible();
    await page.getByRole('heading', { name: 'Select', level: 1 }).click();
    await expect(list(page)).toBeHidden();
    await expect(trigger(page)).toHaveText('Peach');
  });

  test('a disabled select stays shut', async ({ page }) => {
    await open(page);
    await expect(trigger(page, 'Material')).toBeDisabled();
  });
});

test.describe('select panel jelly', () => {
  test('drips out of the trigger and settles on the list', async ({ page }) => {
    await open(page);
    const [first = Number.NaN] = await openAndTrack(page, 20);
    const rest = await settledJelly(content(page), DOWN);
    const box = await boxOf(list(page));
    // It settles in the middle of the list...
    expect(Math.abs(rest - box.height / 2)).toBeLessThan(3);
    // ...having started at least halfway toward the trigger's edge, as a drop.
    expect(first).toBeLessThan(rest - (rest - (await triggerEdge(page))) / 2);
  });

  test('keeps the list up while the jelly tucks back, then returns focus', async ({ page }) => {
    await open(page);
    await trigger(page).click();
    await settledJelly(content(page), DOWN);
    const shown = await chooseAndTime(page);
    expect(shown).toBeGreaterThanOrEqual(EXIT_MS - 20);
    expect(shown).toBeLessThan(EXIT_MS + 400);
    await expect(trigger(page)).toBeFocused();
  });

  test('every surface shares one WebGL context', async ({ page }) => {
    await patchContexts(page);
    await open(page);
    // Three selects: each trigger's glass, its panel, and its highlight.
    await expect(page.locator('[data-jelly="ready"]')).toHaveCount(9);
    await trigger(page).click();
    await settledJelly(content(page), DOWN);
    const made = await webGLContexts(page);
    expect(made).toBe(Number(await supportsWebGL2(page)));
  });

  test('falls back to Canvas 2D without WebGL', async ({ page }) => {
    await patchContexts(page, ['webgl2', 'webgl']);
    await open(page);
    await trigger(page).click();
    const grape = list(page).getByRole('option', { name: 'Grape' });
    expect(Math.abs((await settledHighlight(page)) - (await optionCentre(grape)))).toBeLessThan(1.5);
    expect(await webGLContexts(page)).toBe(0);
  });

  test('shows a plain list and highlight when nothing can draw', async ({ page }) => {
    await patchContexts(page, ['2d', 'webgl2', 'webgl']);
    await page.goto('/select');
    await trigger(page).click();
    await expect(list(page)).toBeVisible();
    await expect(list(page)).not.toHaveAttribute('data-jelly');
    await expect(list(page)).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    const grape = list(page).getByRole('option', { name: 'Grape' });
    await expect(grape).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  });

  test('still chooses when nothing can draw', async ({ page }) => {
    await patchContexts(page, ['2d', 'webgl2', 'webgl']);
    await page.goto('/select');
    await trigger(page).click();
    await list(page).getByRole('option', { name: 'Lime' }).click();
    await expect(list(page)).toBeHidden();
    await expect(trigger(page)).toHaveText('Lime');
  });

  test('matches the visual baseline @visual', async ({ page }, info) => {
    test.skip(info.project.name !== 'chromium', 'Visual baselines are Chromium-only for now.');
    test.skip(process.platform !== 'linux', 'Visual baselines are rendered on Linux in CI.');
    await open(page);
    await trigger(page).click();
    await settledJelly(content(page), DOWN);
    await settledHighlight(page);
    await page.mouse.move(0, 0);
    await expect(page).toHaveScreenshot('select-open.png');
  });
});

test.describe('select highlight jelly', () => {
  test('settles on the highlighted option', async ({ page }) => {
    await open(page);
    await trigger(page).click();
    const grape = list(page).getByRole('option', { name: 'Grape' });
    await expect(grape).toHaveAttribute('data-highlighted');
    expect(Math.abs((await settledHighlight(page)) - (await optionCentre(grape)))).toBeLessThan(1.5);
  });

  test('springs from option to option', async ({ page }) => {
    await open(page);
    await trigger(page).click();
    const from = await settledHighlight(page);
    const path = await pressAndTrack(page, 'ArrowDown', 40);
    const to = await optionCentre(list(page).getByRole('option', { name: 'Strawberry' }));
    expect(Math.abs((await settledHighlight(page)) - to)).toBeLessThan(1.5);
    // It travels there: some frame shows it on the way, not on either option.
    expect(between(path, from, to), JSON.stringify({ from, to, path })).toBe(true);
  });

  test('stays on the option as the list scrolls', async ({ page }) => {
    await open(page);
    await trigger(page, 'Flavour').click();
    const viewport = list(page, 'Flavour').locator('.agar-select-viewport');
    // Opening moves focus onto the first option a moment later.
    await expect(list(page, 'Flavour').getByRole('option', { name: 'Blackcurrant' })).toBeFocused();
    await page.keyboard.press('End');
    const plum = list(page, 'Flavour').getByRole('option', { name: 'Plum' });
    await expect(plum).toBeFocused();
    expect(await viewport.evaluate((element) => element.scrollTop)).toBeGreaterThan(0);
    expect(Math.abs((await settledHighlight(page, 'Flavour')) - (await optionCentre(plum)))).toBeLessThan(1.5);
  });

  test('moves without overshooting under reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page);
    await trigger(page).click();
    await settledHighlight(page);
    const path = await pressAndTrack(page, 'ArrowDown', 40);
    const to = await optionCentre(list(page).getByRole('option', { name: 'Strawberry' }));
    expect(isMonotonic(path, 0.5)).toBe(true);
    expect(Math.max(...path)).toBeLessThanOrEqual(to + 1);
  });
});
