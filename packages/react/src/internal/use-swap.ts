import type { RefObject } from 'react';
import { useEffect } from 'react';

import { noop } from '#internal/noop';

// The label's own `data-show` content: the flex items that make room for
// themselves as they swap in, and give it back as they swap out.
const SWAPPED = ':scope > .agar-button-label > [data-show]';

// Each item's natural width, as `--agar-show-width`: hidden ones fold away by
// that much, so the label (and the jelly with it) springs between widths
// instead of snapping. `offsetWidth` ignores the `scale` they pop in with.
// A button that isn't rendered (it, or an ancestor, is `display: none`)
// reads 0 for everything, so it keeps the widths it had.
function measure(root: HTMLElement): void {
  if (root.getClientRects().length === 0) {
    return;
  }
  // Folded rather than hidden from here on, so hidden items have a width to
  // read. A button mounted hidden waits until it's first shown.
  root.dataset.swap = '';
  for (const item of root.querySelectorAll<HTMLElement>(SWAPPED)) {
    item.style.setProperty('--agar-show-width', `${item.offsetWidth}px`);
  }
}

// Measures again on every pending change, and on every resize, which also
// catches a font that loads late and a button that's shown for the first
// time. Returns the teardown.
function observe(root: HTMLElement): () => void {
  const remeasure = (): void => {
    measure(root);
  };
  const pending = new MutationObserver(remeasure);
  pending.observe(root, { attributes: true, attributeFilter: ['data-pending'] });
  const sizes = typeof ResizeObserver === 'function' ? new ResizeObserver(remeasure) : null;
  sizes?.observe(root);
  return (): void => {
    pending.disconnect();
    sizes?.disconnect();
  };
}

/**
 * Lets `data-show="idle"`/`"pending"` content morph in and out: once the
 * button is rendered, it sets `data-swap` on it, which folds hidden items
 * instead of hiding them, and keeps each item's width current. Until then
 * (no script yet, or mounted hidden), the CSS hides that content outright.
 */
export function useSwap(rootRef: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    const root = rootRef.current;
    if (root === null) {
      return noop;
    }
    measure(root);
    const unobserve = observe(root);
    return (): void => {
      unobserve();
      delete root.dataset.swap;
    };
  }, [rootRef]);
}
