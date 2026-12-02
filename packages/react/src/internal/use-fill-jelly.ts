import type { BodyOptions, JellyParams, Rect } from '@agar/core';
import type { FocusEvent, KeyboardEvent, PointerEvent, RefObject } from 'react';
import { useEffect, useRef } from 'react';

import { noop } from './noop';
import type { Jelly } from './use-jelly';
import { useJelly } from './use-jelly';

// The jelly that fills a small control when it's chosen: a checked checkbox,
// a checked radio. It pops in out of a drop at the centre, overshoots the
// control, and settles as its fill; it shrinks away when the control empties.

// Room past the control for the pop's overshoot and the shadow below it.
const MARGIN = 10;
const MAIN_BUTTON = 0;
// The drop it pops out of, and the bead a press on an empty control makes,
// as shares of the control. The drop draws no smaller than twice the body's
// rounding.
const DROP = 0.2;
const BEAD = 0.62;
// Opacity per second: back in, when it's caught partway through shrinking
// away, and out as it shrinks away. A new drop is opaque from the start.
const FADE_IN = 24;
const FADE_OUT = 14;

// Gelatin, small: a firm squish, and a quick wobble that settles in about
// half a second. It sleeps once it settles. No hover lean: an empty control
// has nothing to lean, and a full one is too small to show it.
const FILL_PARAMS: Partial<JellyParams> = {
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
// Filling pops it out to the control past its edge, and back.
const POP_SPRINGS = { vertK: 560, vertZ: 0.4, settleK: 560, settleZ: 0.4 } as const;
// Emptying pulls it in briskly, without a bounce.
const SHRINK_SPRINGS = { vertK: 700, vertZ: 1, settleK: 700, settleZ: 1 } as const;
const INVISIBLE = 0.01;

export interface FillJellyRefs {
  readonly root: RefObject<HTMLButtonElement | null>;
  readonly canvas: RefObject<HTMLCanvasElement | null>;
}

export interface FillJellyOptions {
  /** The root's attributes that mean it's full, such as `data-checked`. Any one fills it. */
  readonly fullWhen: readonly string[];
  /** The body's shape: its corner radius (none for a circle) and rounding. Its params are the fill's. */
  readonly body: Omit<BodyOptions, 'params'>;
}

type Handler<Event> = ((event: Event) => void) | undefined;
type Pointer = PointerEvent<HTMLButtonElement>;
type Key = KeyboardEvent<HTMLButtonElement>;
type Focus = FocusEvent<HTMLButtonElement>;

/** The consumer's own handlers, which run before the jelly's. */
export interface FillHandlers {
  readonly onPointerDown?: Handler<Pointer>;
  readonly onPointerUp?: Handler<Pointer>;
  readonly onPointerLeave?: Handler<Pointer>;
  readonly onPointerCancel?: Handler<Pointer>;
  readonly onKeyDown?: Handler<Key>;
  readonly onKeyUp?: Handler<Key>;
  readonly onBlur?: Handler<Focus>;
}

/** The same handlers, with the jelly's press and release added. */
export interface ComposedFillHandlers {
  readonly onPointerDown: (event: Pointer) => void;
  readonly onPointerUp: (event: Pointer) => void;
  readonly onPointerLeave: (event: Pointer) => void;
  readonly onPointerCancel: (event: Pointer) => void;
  readonly onKeyDown: (event: Key) => void;
  readonly onKeyUp: (event: Key) => void;
  readonly onBlur: (event: Focus) => void;
}

type IsFull = (root: HTMLElement) => boolean;

function fullTest(fullWhen: readonly string[]): IsFull {
  return (root) => fullWhen.some((name) => root.hasAttribute(name));
}

// Disabled or read-only: a press changes nothing, so the jelly doesn't answer it.
function isInert(root: HTMLElement): boolean {
  return root.dataset.disabled !== undefined || root.dataset.readonly !== undefined;
}

// The whole control, border and all, in the padding box the body measures
// in: full, the border is the jelly's colour, so the jelly covers it.
function boxRect(root: HTMLElement): Rect {
  return {
    left: -root.clientLeft,
    top: -root.clientTop,
    right: root.clientWidth + root.clientLeft,
    bottom: root.clientHeight + root.clientTop,
  };
}

// A square `share` of the control, at its centre.
function centred(root: HTMLElement, share: number): Rect {
  const box = boxRect(root);
  const half = ((box.right - box.left) * share) / 2;
  const middleX = (box.left + box.right) / 2;
  const middleY = (box.top + box.bottom) / 2;
  return { left: middleX - half, right: middleX + half, top: middleY - half, bottom: middleY + half };
}

// Full or empty at once, with no motion: the first layout, and every resize.
function layoutBox(jelly: Jelly, root: HTMLElement, isFull: IsFull): void {
  const full = isFull(root);
  jelly.body.place(full ? boxRect(root) : centred(root, DROP));
  jelly.body.opacity = full ? 1 : 0;
  jelly.body.fadeTo(jelly.body.opacity);
}

// Springs out of a drop at the centre (or from wherever it is) to `target`.
// A new drop is opaque and drawn at once, in the press's own task: the loop's
// next tick steps the whole frame since, and the pop peaks in about 80ms, so
// on a slow device (CI's software WebKit, 5 to 10 fps) the drop was never
// drawn and the first frame showed the control already overfull.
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

function observeFull(root: HTMLElement, fullWhen: readonly string[], onChange: (full: boolean) => void): () => void {
  const isFull = fullTest(fullWhen);
  let full = isFull(root);
  const observer = new MutationObserver(() => {
    if (isFull(root) !== full) {
      full = !full;
      onChange(full);
    }
  });
  observer.observe(root, { attributes: true, attributeFilter: [...fullWhen] });
  return (): void => {
    observer.disconnect();
  };
}

interface Shared {
  readonly jellyRef: RefObject<Jelly | null>;
  readonly pressedRef: RefObject<boolean>;
  readonly isFull: IsFull;
}

// UI SDK owns the state. When the control fills or empties, the jelly pops
// in or shrinks away. Between two full states (checked and indeterminate),
// it stays.
function useFollowFull(
  rootRef: RefObject<HTMLButtonElement | null>,
  fullWhen: readonly string[],
  shared: Shared,
): void {
  const { jellyRef, pressedRef } = shared;
  useEffect(() => {
    const root = rootRef.current;
    return root === null
      ? noop
      : observeFull(root, fullWhen, (full) => {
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
  }, [rootRef, fullWhen, jellyRef, pressedRef]);
}

// A press on a full control squishes it. On an empty one, a bead of jelly
// wells up in the middle, ready to fill it.
function pressDown(shared: Shared, root: HTMLElement): boolean {
  const jelly = shared.jellyRef.current;
  if (jelly === null || isInert(root)) {
    return false;
  }
  if (shared.isFull(root)) {
    jelly.body.pressInPlace();
    jelly.surface.wake();
  } else {
    grow(jelly, root, centred(root, BEAD));
  }
  return true;
}

// Letting go on the control fills or empties it, and the observer pops or
// shrinks the jelly. Letting go anywhere else (or pressing Escape, or
// tabbing away) puts it back. The click that changes the state comes after
// pointerup in the same task, so check once that task is done.
function letGo(shared: Shared, root: HTMLElement): void {
  const { jellyRef, pressedRef } = shared;
  if (!pressedRef.current) {
    return;
  }
  setTimeout(() => {
    const jelly = jellyRef.current;
    if (!pressedRef.current || jelly === null) {
      return;
    }
    pressedRef.current = false;
    if (shared.isFull(root)) {
      jelly.body.release(null);
      jelly.surface.wake();
    } else {
      shrink(jelly, root);
    }
  }, 0);
}

function usePressHandlers(handlers: FillHandlers, shared: Shared): ComposedFillHandlers {
  const release =
    <Event extends Pointer | Key | Focus>(handler: Handler<Event>) =>
    (event: Event): void => {
      handler?.(event);
      letGo(shared, event.currentTarget);
    };
  return {
    onPointerDown: (event) => {
      handlers.onPointerDown?.(event);
      if (event.button === MAIN_BUTTON) {
        shared.pressedRef.current = pressDown(shared, event.currentTarget);
      }
    },
    onPointerUp: release(handlers.onPointerUp),
    onPointerLeave: release(handlers.onPointerLeave),
    onPointerCancel: release(handlers.onPointerCancel),
    // Space fills it; the jelly answers while the key is held.
    onKeyDown: (event) => {
      handlers.onKeyDown?.(event);
      if (event.key === ' ' && !event.repeat) {
        shared.pressedRef.current = pressDown(shared, event.currentTarget);
      }
    },
    onKeyUp: release(handlers.onKeyUp),
    onBlur: release(handlers.onBlur),
  };
}

/**
 * Drives a jelly fill from UI SDK's state on a small control. It only reads
 * that state: it never changes anything. Pass stable `options`.
 */
export function useFillJelly(
  refs: FillJellyRefs,
  options: FillJellyOptions,
  handlers: FillHandlers,
): ComposedFillHandlers {
  const { fullWhen } = options;
  const pressedRef = useRef(false);
  const isFull = fullTest(fullWhen);
  const jellyRef = useJelly(refs.root, refs.canvas, {
    material: 'milk',
    margin: MARGIN,
    body: { ...options.body, params: FILL_PARAMS },
    onLayout: (jelly, root) => {
      layoutBox(jelly, root, isFull);
    },
  });
  const shared = { jellyRef, pressedRef, isFull };
  useFollowFull(refs.root, fullWhen, shared);
  return usePressHandlers(handlers, shared);
}
