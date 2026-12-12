import type { JellyParams, Rect } from '@agar/core';
import type { RefObject } from 'react';
import { useEffect, useRef } from 'react';

import { noop } from '#internal/noop';
import type { Jelly } from '#internal/use-jelly';
import { useJelly } from '#internal/use-jelly';

// The canvas reaches this far past the panel, so the jelly can start (and
// end) on the trigger beside it.
const MARGIN = 72;
const RADIUS = 20;
// Opacity per second, when there's no trigger to grow out of: it fades in
// where the panel is, and out where it was.
const FADE_IN = 16;
const FADE_OUT = 9;
// Pulled back into the trigger, it also fades a little, so if a slow device
// hasn't finished by the time the stylesheet hides it, little is left to go.
const FADE_INTO = 4;
// Opening, the panel holds on to the trigger by a neck this long (seconds)
// while it drips down and fills out, before the neck pinches and snaps.
const NECK_HOLD = 0.32;
// The drop it starts as: this share of the narrower of trigger and panel,
// hanging this far (px) past the trigger's edge from this far inside it.
const DROP_WIDTH = 0.6;
const DROP_OUT = 4;
const DROP_IN = 2;
// Closing, it's pulled this far (px) inside the trigger: the renderer rounds
// every outline out by ROUND (10px), so less would leave a lip showing.
const TUCK = 26;
const TUCK_DEPTH = 12;
// Closing, the neck forms as it nears the trigger, then lets go once the
// trigger has it, so it doesn't fill the trigger's edge.
const NECK_CLOSE_HOLD = 0.12;

// The panel drips out slowly and wobbles as it lands, like a drop of jelly
// filling out. No idle breathing, so it sleeps once it settles.
const PANEL_PARAMS: Partial<JellyParams> = {
  breathe: 0,
  maxStretch: 20,
  maxDisp: 14,
  vertK: 150,
  vertZ: 0.6,
  // The sides follow slower than the top and bottom: it drops clear of the
  // trigger before it widens past it.
  settleK: 70,
  settleZ: 0.72,
};
// Closing pulls it back up into the trigger briskly and without a bounce:
// the stylesheet hides the panel 360ms after the close.
const CLOSE_SPRINGS = { vertK: 420, vertZ: 0.95, settleK: 420, settleZ: 0.95 } as const;
const OPEN_SPRINGS = {
  vertK: PANEL_PARAMS.vertK,
  vertZ: PANEL_PARAMS.vertZ,
  settleK: PANEL_PARAMS.settleK,
  settleZ: PANEL_PARAMS.settleZ,
} as const;

export interface PanelJellyRefs {
  readonly content: RefObject<HTMLDivElement | null>;
  readonly canvas: RefObject<HTMLCanvasElement | null>;
  readonly trigger: RefObject<HTMLButtonElement | null>;
}

function isOpen(content: HTMLElement): boolean {
  return content.dataset.open !== undefined;
}

// The panel's own box, in its padding box: where the jelly settles.
function panelRect(content: HTMLElement): Rect {
  return { left: 0, top: 0, right: content.clientWidth, bottom: content.clientHeight };
}

// The trigger's box, in the panel's padding box. Null when there's no
// trigger on the page, or the panel isn't laid out.
function triggerRect(content: HTMLElement, trigger: HTMLElement | null): Rect | null {
  if (trigger === null || !trigger.isConnected || content.clientWidth === 0) {
    return null;
  }
  const from = trigger.getBoundingClientRect();
  const box = content.getBoundingClientRect();
  const left = box.left + content.clientLeft;
  const top = box.top + content.clientTop;
  return { left: from.left - left, right: from.right - left, top: from.top - top, bottom: from.bottom - top };
}

type Side = 'top' | 'bottom' | 'left' | 'right';

// Which side of the trigger the panel is on.
function sideOf(trigger: Rect, panel: Rect): Side {
  const below = panel.top - trigger.bottom;
  const above = trigger.top - panel.bottom;
  const right = panel.left - trigger.right;
  const left = trigger.left - panel.right;
  const most = Math.max(below, above, right, left);
  if (most === above) {
    return 'top';
  }
  if (most === right) {
    return 'right';
  }
  return most === left ? 'left' : 'bottom';
}

// How far a drop reaches past the trigger's edge (negative: it stays
// inside), from how far within it.
interface Reach {
  readonly out: number;
  readonly inside: number;
}

// Where a drop sits along the trigger's edge: narrower than either the
// trigger or the panel, centred where they overlap, kept on the trigger.
function span(trigger: readonly [number, number], panel: readonly [number, number]): [number, number] {
  const [from, to] = trigger;
  const middle = (Math.max(from, panel[0]) + Math.min(to, panel[1])) / 2;
  const half = (Math.min(to - from, panel[1] - panel[0]) * DROP_WIDTH) / 2;
  const centre = Math.min(Math.max(middle, from + half), to - half);
  return [centre - half, centre + half];
}

// The drop's box on each side, from its span along the edge.
const ON_SIDE: Record<Side, (trigger: Rect, along: [number, number], reach: Reach) => Rect> = {
  top: (trigger, [start, end], { out, inside }) => ({
    left: start,
    right: end,
    top: trigger.top - out,
    bottom: trigger.top + inside,
  }),
  bottom: (trigger, [start, end], { out, inside }) => ({
    left: start,
    right: end,
    top: trigger.bottom - inside,
    bottom: trigger.bottom + out,
  }),
  left: (trigger, [start, end], { out, inside }) => ({
    left: trigger.left - out,
    right: trigger.left + inside,
    top: start,
    bottom: end,
  }),
  right: (trigger, [start, end], { out, inside }) => ({
    left: trigger.right - inside,
    right: trigger.right + out,
    top: start,
    bottom: end,
  }),
};

// A drop on the trigger's edge, facing the panel.
function drop(trigger: Rect, panel: Rect, reach: Reach): Rect {
  const side = sideOf(trigger, panel);
  const along =
    side === 'top' || side === 'bottom'
      ? span([trigger.left, trigger.right], [panel.left, panel.right])
      : span([trigger.top, trigger.bottom], [panel.top, panel.bottom]);
  return ON_SIDE[side](trigger, along, reach);
}

// Drips out of the trigger into the panel: a drop forms on the trigger's
// edge (nothing is drawn inside the trigger, which draws its own glass),
// falls and fills out into the panel while a wide neck holds on, then the
// neck pinches and snaps.
function dripFrom(jelly: Jelly, at: Rect, panel: Rect): void {
  Object.assign(jelly.body.params, OPEN_SPRINGS);
  jelly.body.neck.attachAtOnce(at, { holdFor: NECK_HOLD });
  jelly.body.place(drop(at, panel, { out: DROP_OUT, inside: DROP_IN }));
  jelly.body.opacity = 1;
  jelly.body.fadeTo(1);
  jelly.body.morphTo(panel);
}

// Without a trigger to grow from, it fades in where the panel is.
function fadeIn(jelly: Jelly, panel: Rect): void {
  jelly.body.neck.clear();
  jelly.body.place(panel);
  jelly.body.opacity = 0;
  jelly.body.fadeTo(1, FADE_IN);
}

function grow(jelly: Jelly, content: HTMLElement, trigger: HTMLElement | null): void {
  // Read the colour fresh. It may have changed while the panel was closed,
  // and Firefox doesn't restyle an open popover when the theme changes.
  jelly.recolor();
  const at = triggerRect(content, trigger);
  const panel = panelRect(content);
  if (at === null) {
    fadeIn(jelly, panel);
  } else {
    dripFrom(jelly, at, panel);
  }
  // Show the drop in this frame. Left to the loop, its first tick would
  // step a whole frame first, and on a slow device (CI's software WebKit,
  // at about 5 fps) the jelly was most of the way out before it was drawn.
  jelly.surface.drawNow();
}

// Pulls back up into the trigger, the neck forming again as it nears, until
// the trigger has swallowed it. Without a trigger, it fades out. The
// stylesheet keeps the closing panel on the page for as long as this takes.
function shrink(jelly: Jelly, content: HTMLElement, trigger: HTMLElement | null): void {
  const to = triggerRect(content, trigger);
  const from = jelly.body.rest;
  if (to === null || from === null) {
    jelly.body.fadeTo(0, FADE_OUT);
  } else {
    Object.assign(jelly.body.params, CLOSE_SPRINGS);
    jelly.body.neck.attach(to, { holdFor: NECK_CLOSE_HOLD, keepMask: true });
    jelly.body.fadeTo(0, FADE_INTO);
    jelly.body.morphTo(drop(to, from, { out: TUCK_DEPTH - TUCK, inside: TUCK }));
  }
  jelly.surface.wake();
}

function observeOpen(content: HTMLElement, onChange: (open: boolean) => void): () => void {
  let open = isOpen(content);
  const observer = new MutationObserver(() => {
    if (isOpen(content) !== open) {
      open = !open;
      onChange(open);
    }
  });
  observer.observe(content, { attributes: true, attributeFilter: ['data-open'] });
  return (): void => {
    observer.disconnect();
  };
}

// UI SDK owns opening and closing. When it opens the panel, wait a frame for
// it to be placed, then grow the jelly out of the trigger. When it closes,
// shrink the jelly back.
function useFollowOpen(refs: PanelJellyRefs, jellyRef: RefObject<Jelly | null>, frameRef: RefObject<number>): void {
  useEffect(() => {
    const content = refs.content.current;
    if (content === null) {
      return noop;
    }
    const unobserve = observeOpen(content, (open) => {
      cancelAnimationFrame(frameRef.current);
      const jelly = jellyRef.current;
      if (jelly === null) {
        return;
      }
      if (open) {
        frameRef.current = requestAnimationFrame(() => {
          frameRef.current = 0;
          grow(jelly, content, refs.trigger.current);
        });
      } else {
        shrink(jelly, content, refs.trigger.current);
      }
    });
    return (): void => {
      unobserve();
      cancelAnimationFrame(frameRef.current);
    };
  }, [refs, jellyRef, frameRef]);
}

/**
 * Drives a glass jelly from the `data-open` state UI SDK writes on a popup
 * (a popover's panel, a select's list): it grows out of the trigger as the
 * panel opens, follows the panel's size while it's open, and
 * shrinks back as it closes. It only reads that state: it never opens or
 * closes anything.
 */
export function usePanelJelly(refs: PanelJellyRefs): void {
  const frameRef = useRef(0);
  const jellyRef = useJelly(refs.content, refs.canvas, {
    material: 'glass',
    margin: MARGIN,
    body: { radius: RADIUS, params: PANEL_PARAMS },
    // The panel's size settles after it opens (fonts, content), so follow it.
    // A popover that's open from the start just appears.
    onLayout: (jelly, content) => {
      // While a grow is waiting for its frame, leave the body alone: placed
      // on the panel now, a loop that's already running (another jelly still
      // moving) would draw it there for a frame before it drips out.
      if (!isOpen(content) || content.clientWidth === 0 || frameRef.current !== 0) {
        return;
      }
      if (jelly.body.rest === null) {
        jelly.body.place(panelRect(content));
      } else {
        jelly.body.morphTo(panelRect(content));
      }
    },
  });
  useFollowOpen(refs, jellyRef, frameRef);
}
