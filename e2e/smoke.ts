import type { TestDetails } from '@playwright/test';

/**
 * Marks a test that also runs in Firefox and WebKit. Keep the set small: what
 * differs between engines (tab order, each renderer and its fallbacks, the
 * popover's exit timing, Firefox's top layer), not what any engine would catch.
 */
export const SMOKE: TestDetails = { tag: '@smoke' };
