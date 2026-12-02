// A button whose width changes can move too (right-aligned or centred), and
// its jelly measures from the button. These keep the jelly where it was on
// screen as it springs to the new width, and the canvas over it meanwhile.

import type { Insets, Rect } from '@agar/core';
import { NO_INSETS } from '@agar/core';

import type { Jelly } from './use-jelly';

// Where a button was laid out last, in layout px from its offset parent
// (scrolling and transforms don't change it).
interface Spot {
  readonly parent: Element | null;
  readonly left: number;
}
const spots = new WeakMap<HTMLElement, Spot>();

function spotOf(root: HTMLElement): Spot {
  return { parent: root.offsetParent, left: root.offsetLeft };
}

// How far right the button's left edge moved because its width changed by
// `-narrower` px: a right-aligned button that gets narrower moves right by
// all of it, a centred one by half, a left-aligned one not at all. Movement
// for any other reason since its last layout (a sibling growing) isn't the
// jelly's to follow, so it's capped at the change in width.
function slide(from: Spot | undefined, to: Spot, narrower: number): number {
  if (from === undefined || from.parent !== to.parent) {
    return 0;
  }
  return Math.min(Math.max(to.left - from.left, Math.min(0, narrower)), Math.max(0, narrower));
}

// How far the body is past `box` on each side: the canvas reaches that much
// further while it is. Up to `slack` (a wobble as the width springs) is the
// margin's, so it doesn't resize the canvas.
function overflow(body: Rect, box: Rect, slack: number): Insets {
  const past = {
    left: Math.ceil(Math.max(0, box.left - body.left)),
    right: Math.ceil(Math.max(0, body.right - box.right)),
    top: Math.ceil(Math.max(0, box.top - body.top)),
    bottom: Math.ceil(Math.max(0, body.bottom - box.bottom)),
  };
  return Object.values(past).some((px) => px > slack) ? past : NO_INSETS;
}

/**
 * Reaches the canvas over where the body is now, keeping any reach it has,
 * when it's more than half of `margin` past `box`.
 */
export function reachOver(jelly: Jelly, box: Rect, margin: number): void {
  const past = overflow(jelly.body.extent, box, margin / 2);
  const { reach } = jelly.surface;
  jelly.surface.setReach({
    left: Math.max(reach.left, past.left),
    right: Math.max(reach.right, past.right),
    top: Math.max(reach.top, past.top),
    bottom: Math.max(reach.bottom, past.bottom),
  });
}

/** Once the body is back within half of `margin` of its rest, the canvas shrinks back. Call it on each draw. */
export function pullIn(jelly: Jelly, margin: number): void {
  const { rest } = jelly.body;
  if (rest !== null && overflow(jelly.body.extent, rest, margin / 2) === NO_INSETS) {
    jelly.surface.setReach(NO_INSETS);
  }
}

/**
 * Notes where the button is laid out now. Returns how far its left edge moved
 * since its last layout because its width changed: pass how much narrower it
 * got (negative when wider).
 */
export function followWidth(root: HTMLElement): (narrower: number) => number {
  const from = spots.get(root);
  const to = spotOf(root);
  spots.set(root, to);
  return (narrower) => slide(from, to, narrower);
}
