// Visual baselines on a fake clock: the jelly's frames run only when a test
// steps the clock, so every run settles on the same frame, however busy the
// machine. Real time made baselines wait for the jelly to stop moving, and a
// slow runner's frames came out different.
import type { Page } from '@playwright/test';
import { expect } from '@playwright/test';

// Long enough for any jelly to settle, wobble and all.
const SETTLE_MS = 4000;
// One frame and a bit, while waiting for the jelly to first draw.
const FRAME_MS = 20;

export type Scheme = 'dark' | 'light';

/** Steps the fake clock until every jelly has settled. */
export async function step(page: Page): Promise<void> {
  await page.clock.runFor(SETTLE_MS);
}

/** Moves the mouse off the page, so no jelly leans toward it, and steps the clock. */
export async function settle(page: Page): Promise<void> {
  await page.mouse.move(0, 0);
  await step(page);
}

// The page hydrates on real time, but the jelly draws on the fake clock: step
// it a frame at a time until the first jelly says it has drawn.
async function firstDraw(page: Page): Promise<void> {
  const drawn = page.locator('[data-jelly="ready"]');
  await expect
    .poll(async () => {
      await page.clock.runFor(FRAME_MS);
      return drawn.count();
    })
    .toBeGreaterThan(0);
}

/** Opens a page on a fake clock, in a colour scheme, and lets its jellies settle. */
export async function openStill(page: Page, path: string, scheme: Scheme = 'light'): Promise<void> {
  await page.clock.install();
  await page.emulateMedia({ colorScheme: scheme });
  await page.goto(path);
  await firstDraw(page);
  await settle(page);
}

/** Opens a page whose jellies can't draw, on a fake clock, once its scripts have run. */
export async function openPlain(page: Page, path: string): Promise<void> {
  await page.clock.install();
  await page.goto(path, { waitUntil: 'networkidle' });
  await settle(page);
}
