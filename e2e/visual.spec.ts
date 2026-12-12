// The visual baselines: every component at rest in both themes, after an
// interaction, and in its fallbacks, on a fake clock so each shot is the same
// settled frame. Chromium only, rendered on Linux by the "Update visual
// snapshots" workflow.
import type { Locator, Page, TestDetails } from '@playwright/test';
import { expect, test } from '@playwright/test';

import { patchContexts } from './jelly';
import { tab } from './keyboard';
import type { Scheme } from './still';
import { openPlain, openStill, settle, step } from './still';

const VISUAL: TestDetails = { tag: '@visual' };
const SCHEMES: readonly Scheme[] = ['light', 'dark'];

interface Stage {
  readonly name: string;
  // What the interaction shot shows, for its file name.
  readonly state: string;
  // Leaves the mouse where the shot wants it; the test steps the clock after.
  readonly act: (page: Page) => Promise<void>;
}

async function clickAndLeave(target: Locator): Promise<void> {
  await target.click();
  await target.page().mouse.move(0, 0);
}

// Holds the mouse down in the middle of the target, to show the squish.
async function hold(target: Locator): Promise<void> {
  const box = await target.boundingBox();
  const page = target.page();
  await page.mouse.move((box?.x ?? 0) + (box?.width ?? 0) / 2, (box?.y ?? 0) + (box?.height ?? 0) / 2);
  await page.mouse.down();
}

async function tabIn(page: Page): Promise<void> {
  await page.getByRole('link', { name: 'View as Markdown' }).focus();
  await tab(page);
}

const STAGES: readonly Stage[] = [
  {
    name: 'button',
    state: 'pressed',
    act: async (page) => {
      await hold(page.getByRole('button', { name: 'Publish' }));
    },
  },
  { name: 'checkbox', state: 'focused', act: tabIn },
  {
    name: 'radio',
    state: 'chosen',
    act: async (page) => {
      await clickAndLeave(page.getByRole('radio', { name: 'Express (2 days)' }));
    },
  },
  {
    name: 'switch',
    state: 'toggled',
    act: async (page) => {
      await clickAndLeave(page.getByRole('switch', { name: 'Airplane mode' }));
    },
  },
  {
    name: 'tabs',
    state: 'moved',
    act: async (page) => {
      await clickAndLeave(page.getByRole('tab', { name: 'Motion' }));
    },
  },
];

const POPUPS: readonly Stage[] = [
  {
    name: 'popover',
    state: 'open',
    act: async (page) => {
      await clickAndLeave(page.getByRole('button', { name: 'What is agar?' }));
    },
  },
  {
    name: 'select',
    state: 'open',
    act: async (page) => {
      await clickAndLeave(page.getByRole('combobox').first());
    },
  },
];

// The demo stage: the first section on a component's page.
function stage(page: Page): Locator {
  return page.locator('section').first();
}

function atRest({ name }: Stage, scheme: Scheme): void {
  test(`${name} at rest, ${scheme}`, VISUAL, async ({ page }) => {
    await openStill(page, `/${name}`, scheme);
    await expect(stage(page)).toHaveScreenshot(`${name}-${scheme}.png`);
  });
}

function afterActing({ name, state, act }: Stage): void {
  test(`${name}, ${state}`, VISUAL, async ({ page }) => {
    await openStill(page, `/${name}`);
    await act(page);
    await step(page);
    await expect(stage(page)).toHaveScreenshot(`${name}-${state}.png`);
  });
}

function inFallbacks({ name }: Stage): void {
  test(`${name} drawn by Canvas 2D`, VISUAL, async ({ page }) => {
    await patchContexts(page, ['webgl2', 'webgl']);
    await openStill(page, `/${name}`);
    await expect(stage(page)).toHaveScreenshot(`${name}-canvas-2d.png`);
  });
  test(`${name} with nothing to draw on`, VISUAL, async ({ page }) => {
    await patchContexts(page, ['2d', 'webgl2', 'webgl']);
    await openPlain(page, `/${name}`);
    await expect(stage(page)).toHaveScreenshot(`${name}-plain.png`);
  });
}

function opened({ name, state, act }: Stage, scheme: Scheme): void {
  test(`${name}, ${state}, ${scheme}`, VISUAL, async ({ page }) => {
    await openStill(page, `/${name}`, scheme);
    await act(page);
    await settle(page);
    await expect(page).toHaveScreenshot(`${name}-${state}-${scheme}.png`);
  });
}

test.describe('visual baselines', () => {
  test.skip(process.platform !== 'linux', 'Visual baselines are rendered on Linux in CI.');

  for (const component of [...STAGES, ...POPUPS]) {
    for (const scheme of SCHEMES) {
      atRest(component, scheme);
    }
    inFallbacks(component);
  }
  for (const component of STAGES) {
    afterActing(component);
  }
  for (const component of POPUPS) {
    for (const scheme of SCHEMES) {
      opened(component, scheme);
    }
  }
});
