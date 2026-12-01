import type { JellyParams, Rect } from '@agar/core';
import type { FocusEvent, KeyboardEvent, PointerEvent, RefObject } from 'react';
import { useEffect, useRef } from 'react';

import { noop } from '#internal/noop';
import type { Jelly } from '#internal/use-jelly';
import { useJelly } from '#internal/use-jelly';

// Room past the box for the pop's overshoot and the shadow below it.
const MARGIN = 10;
const MAIN_BUTTON = 0;
// The jelly's corner radius, matching the box's default 5px, and how far the
// renderer rounds it out. The default rounding (10px) can't draw anything
// smaller than a 21px circle, so a 20px box would come out round.
const RADIUS = 5;
const ROUNDING = 4;
// The drop it pops out of, and the bead a press on an empty box makes, as
// shares of the box. The drop draws no smaller than twice the rounding.
const DROP = 0.2;
const BEAD = 0.62;
// Opacity per second: back in, when it's caught partway through shrinking
// away, and out as it shrinks away. A new drop is opaque from the start.
const FADE_IN = 24;
const FADE_OUT = 14;

// Gelatin, small: a firm squish, and a quick wobble that settles in about
// half a second. It sleeps once it settles. No hover lean: an empty box has
// nothing to lean, and a full one is too small to show it.
const CHECKBOX_PARAMS: Partial<JellyParams> = {
  breathe: 0,
  pokeK: 420,
  pokeZ: 0.24,
  pokeWiden: 1.6,
  pokeFlatten: 0.16,
  surfK: 520,
  surfZ: 0.12,
  maxDisp: 3,
  hoverReach: 0,
};
// Checking pops it out to the box past its edge, and back.
const POP_SPRINGS = { vertK: 560, vertZ: 0.4, settleK: 560, settleZ: 0.4 } as const;
// Unchecking pulls it in briskly, without a bounce.
const SHRINK_SPRINGS = { vertK: 700, vertZ: 1, settleK: 700, settleZ: 1 } as const;
const INVISIBLE = 0.01;

export interface CheckboxJellyRefs {
  readonly root: RefObject<HTMLButtonElement | null>;
  readonly canvas: RefObject<HTMLCanvasElement | null>;
}

type Handler<Event> = ((event: Event) => void) | undefined;
type Pointer = PointerEvent<HTMLButtonElement>;
type Key = KeyboardEvent<HTMLButtonElement>;
type Focus = FocusEvent<HTMLButtonElement>;

/** The consumer's own handlers, which run before the jelly's. */
export interface CheckboxHandlers {
  readonly onPointerDown?: Handler<Pointer>;
  readonly onPointerUp?: Handler<Pointer>;
  readonly onPointerLeave?: Handler<Pointer>;
  readonly onPointerCancel?: Handler<Pointer>;
  readonly onKeyDown?: Handler<Key>;
  readonly onKeyUp?: Handler<Key>;
  readonly onBlur?: Handler<Focus>;
}

/** The same handlers, with the jelly's press and release added. */
export interface ComposedCheckboxHandlers {
  readonly onPointerDown: (event: Pointer) => void;
  readonly onPointerUp: (event: Pointer) => void;
  readonly onPointerLeave: (event: Pointer) => void;
  readonly onPointerCancel: (event: Pointer) => void;
  readonly onKeyDown: (event: Key) => void;
  readonly onKeyUp: (event: Key) => void;
  readonly onBlur: (event: Focus) => void;
}

// Checked or indeterminate: either way the box is full of jelly.
function isFull(root: HTMLElement): boolean {
  return root.dataset.checked !== undefined || root.dataset.indeterminate !== undefined;
}

// Disabled or read-only: a press changes nothing, so the jelly doesn't answer it.
function isInert(root: HTMLElement): boolean {
  return root.dataset.disabled !== undefined || root.dataset.readonly !== undefined;
}

// The whole box, border and all, in the padding box the body measures in:
// checked, the border is the jelly's colour, so the jelly covers it.
function boxRect(root: HTMLElement): Rect {
  return {
    left: -root.clientLeft,
    top: -root.clientTop,
    right: root.clientWidth + root.clientLeft,
    bottom: root.clientHeight + root.clientTop,
  };
}

// A square `share` of the box, at its centre.
function centred(root: HTMLElement, share: number): Rect {
  const box = boxRect(root);
  const half = ((box.right - box.left) * share) / 2;
  const middleX = (box.left + box.right) / 2;
  const middleY = (box.top + box.bottom) / 2;
  return { left: middleX - half, right: middleX + half, top: middleY - half, bottom: middleY + half };
}

// Full or empty at once, with no motion: the first layout, and every resize.
function layoutBox(jelly: Jelly, root: HTMLElement): void {
  const full = isFull(root);
  jelly.body.place(full ? boxRect(root) : centred(root, DROP));
  jelly.body.opacity = full ? 1 : 0;
  jelly.body.fadeTo(jelly.body.opacity);
}

// Springs out of a drop at the centre (or from wherever it is) to `target`.
// A new drop is opaque and drawn at once, in the press's own task: the loop's
// next tick steps the whole frame since, and the pop peaks in about 80ms, so
// on a slow device (CI's software WebKit, 5 to 10 fps) the drop was never
// drawn and the first frame showed the box already overfull.
function grow(jelly: Jelly, root: HTMLElement, target: Rect): void {
  const { body } = jelly;
  if (body.opacity < INVISIBLE) {
    body.place(centred(root, DROP));
    body.opacity = 1;
  }
  // A morph keeps a press's squish, so let go of it first.
  body.release(null);
  Object.assign(body.params, POP_SPRINGS);
  body.morphTo(target);
  body.fadeTo(1, FADE_IN);
  jelly.surface.drawNow();
}

// Pulls back into a drop at the centre and fades away.
function shrink(jelly: Jelly, root: HTMLElement): void {
  const { body } = jelly;
  body.release(null);
  Object.assign(body.params, SHRINK_SPRINGS);
  body.morphTo(centred(root, DROP));
  body.fadeTo(0, FADE_OUT);
  jelly.surface.wake();
}

function observeFull(root: HTMLElement, onChange: (full: boolean) => void): () => void {
  let full = isFull(root);
  const observer = new MutationObserver(() => {
    if (isFull(root) !== full) {
      full = !full;
      onChange(full);
    }
  });
  observer.observe(root, { attributes: true, attributeFilter: ['data-checked', 'data-indeterminate'] });
  return (): void => {
    observer.disconnect();
  };
}

// UI SDK owns the state. When the box fills or empties, the jelly pops in or
// shrinks away. Going between checked and indeterminate, it stays.
function useFollowChecked(
  rootRef: RefObject<HTMLButtonElement | null>,
  jellyRef: RefObject<Jelly | null>,
  pressedRef: RefObject<boolean>,
): void {
  useEffect(() => {
    const root = rootRef.current;
    return root === null
      ? noop
      : observeFull(root, (full) => {
          const jelly = jellyRef.current;
          pressedRef.current = false;
          if (jelly === null) {
            return;
          }
          if (full) {
            grow(jelly, root, boxRect(root));
          } else {
            shrink(jelly, root);
          }
        });
  }, [rootRef, jellyRef, pressedRef]);
}

// A press on a full box squishes it. On an empty one, a bead of jelly wells
// up in the middle, ready to fill it.
function pressDown(jellyRef: RefObject<Jelly | null>, root: HTMLElement): boolean {
  const jelly = jellyRef.current;
  if (jelly === null || isInert(root)) {
    return false;
  }
  if (isFull(root)) {
    jelly.body.pressInPlace();
    jelly.surface.wake();
  } else {
    grow(jelly, root, centred(root, BEAD));
  }
  return true;
}

// Letting go on the box toggles it, and the observer pops or shrinks the
// jelly. Letting go anywhere else (or pressing Escape, or tabbing away) puts
// it back. The click that toggles comes after pointerup in the same task, so
// check once that task is done.
function letGo(jellyRef: RefObject<Jelly | null>, pressedRef: RefObject<boolean>, root: HTMLElement): void {
  if (!pressedRef.current) {
    return;
  }
  setTimeout(() => {
    const jelly = jellyRef.current;
    if (!pressedRef.current || jelly === null) {
      return;
    }
    pressedRef.current = false;
    if (isFull(root)) {
      jelly.body.release(null);
      jelly.surface.wake();
    } else {
      shrink(jelly, root);
    }
  }, 0);
}

function usePressHandlers(
  handlers: CheckboxHandlers,
  jellyRef: RefObject<Jelly | null>,
  pressedRef: RefObject<boolean>,
): ComposedCheckboxHandlers {
  const release =
    <Event extends Pointer | Key | Focus>(handler: Handler<Event>) =>
    (event: Event): void => {
      handler?.(event);
      letGo(jellyRef, pressedRef, event.currentTarget);
    };
  return {
    onPointerDown: (event) => {
      handlers.onPointerDown?.(event);
      if (event.button === MAIN_BUTTON) {
        pressedRef.current = pressDown(jellyRef, event.currentTarget);
      }
    },
    onPointerUp: release(handlers.onPointerUp),
    onPointerLeave: release(handlers.onPointerLeave),
    onPointerCancel: release(handlers.onPointerCancel),
    // Space checks it; the jelly answers while the key is held.
    onKeyDown: (event) => {
      handlers.onKeyDown?.(event);
      if (event.key === ' ' && !event.repeat) {
        pressedRef.current = pressDown(jellyRef, event.currentTarget);
      }
    },
    onKeyUp: release(handlers.onKeyUp),
    onBlur: release(handlers.onBlur),
  };
}

/**
 * Drives a grape jelly fill from UI SDK's checkbox state. It only reads that
 * state: it never checks anything.
 */
export function useCheckboxJelly(refs: CheckboxJellyRefs, handlers: CheckboxHandlers): ComposedCheckboxHandlers {
  const pressedRef = useRef(false);
  const jellyRef = useJelly(refs.root, refs.canvas, {
    material: 'milk',
    margin: MARGIN,
    body: { radius: RADIUS, round: ROUNDING, params: CHECKBOX_PARAMS },
    onLayout: layoutBox,
  });
  useFollowChecked(refs.root, jellyRef, pressedRef);
  return usePressHandlers(handlers, jellyRef, pressedRef);
}
