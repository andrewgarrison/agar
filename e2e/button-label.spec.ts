// A button whose label changes width all at once: a consumer's "Save
// changes" that becomes "Saved" when its action settles. Its jelly springs
// from the old width to the new one, and must stay whole on the way.
import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';

import { settledJelly } from './jelly';

// Glass jelly is faint (its body reads 36 to 60 alpha), so count fainter
// pixels than the default cutoff as jelly, as button.spec.ts does.
const GLASS = 30;
// Jelly cut off square at the canvas's edge leaves its rim there, at 150 alpha
// or more. At rest the edge is clear (0): the margin holds the shadow's tail.
const CLEAR = GLASS / 2;
// Long enough for the jelly to spring to its new width.
const SPRING_MS = 600;

// Opens the demo with its rows packed to the right, so a button's left edge
// jumps right as it narrows, and returns the slow "Save changes" button.
async function open(page: Page): Promise<Locator> {
  await page.goto('/button');
  await page.addStyleTag({ content: '.row:has(> .agar-button) { justify-content: flex-end; }' });
  // By place, not name: the name changes.
  const save = page.locator('.agar-button').nth(2);
  await expect(save).toHaveAccessibleName('Save changes');
  await expect(save).toHaveAttribute('data-jelly', 'ready');
  await settledJelly(save, { solid: GLASS });
  return save;
}

/** Sets the label's text to `text` as soon as the button stops being pending. */
async function relabelWhenSettled(root: Locator, text: string): Promise<void> {
  await root.evaluate((element, next) => {
    const observer = new MutationObserver(() => {
      const label = element.querySelector('.agar-button-label');
      const node = [...(label?.childNodes ?? [])].findLast((child) => child.nodeType === Node.TEXT_NODE);
      if (element.dataset.pending === undefined && node !== undefined) {
        observer.disconnect();
        node.textContent = next;
      }
    });
    observer.observe(element, { attributes: true, attributeFilter: ['data-pending'] });
  }, text);
}

/**
 * Waits in the page until the button stops being pending, then reads its
 * canvas every frame for `ms`: the most opaque pixel in the canvas's left
 * and right columns each time.
 */
async function edgeAlphaOnceSettled(root: Locator, ms: number): Promise<number[]> {
  const samples = await root.evaluate(async (element, duration) => {
    const canvas = element.querySelector('canvas');
    const context = canvas?.getContext('2d');
    if (!canvas || !context) {
      throw new Error('no jelly canvas');
    }
    const edge = (): number => {
      const column = (x: number): number => {
        const { data } = context.getImageData(x, 0, 1, canvas.height);
        return Math.max(...data.filter((_, index) => index % 4 === 3));
      };
      return Math.max(column(0), column(canvas.width - 1));
    };
    // Resolves with the time once `data-pending` changes.
    const settle = async (): Promise<number> => {
      const { promise, resolve } = Promise.withResolvers<number>();
      const observer = new MutationObserver(() => {
        observer.disconnect();
        resolve(performance.now());
      });
      observer.observe(element, { attributes: true, attributeFilter: ['data-pending'] });
      const at = await promise;
      return at;
    };
    const frames = async (start: number): Promise<number[]> => {
      const { promise, resolve } = Promise.withResolvers<number>();
      requestAnimationFrame(resolve);
      const now = await promise;
      if (now - start > duration) {
        return [];
      }
      const here = edge();
      const rest = await frames(start);
      return [here, ...rest];
    };
    const path = await frames(await settle());
    return path;
  }, ms);
  return samples;
}

test.describe('button jelly, as its label changes', () => {
  test('a right-aligned button whose label gets shorter is never cut off at the canvas edge', async ({ page }) => {
    const save = await open(page);
    // About 50px shorter, all at once.
    await relabelWhenSettled(save, 'Saved');
    await save.focus();
    await page.keyboard.press('Enter');
    await expect(save).toHaveAttribute('data-pending');
    const edges = await edgeAlphaOnceSettled(save, SPRING_MS);
    await expect(save).toHaveAccessibleName('Saved');
    expect(edges.length).toBeGreaterThan(2);
    expect(Math.max(...edges)).toBeLessThan(CLEAR);
  });
});
