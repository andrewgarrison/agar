import type { BodyOptions, JellyParams, Rect } from '@agar/core';
import type { FocusEvent, KeyboardEvent, PointerEvent, RefObject } from 'react';

import { followCap } from './cap-outline';
import type { Jelly } from './use-jelly';
import { useJelly } from './use-jelly';

// A cap of clear jelly glass over a small control (a checkbox, a radio),
// after bilalgursen/liquid-glass's checkbox: it sits on the control at rest,
// with the control's well and its colour showing through. It swells a little
// while it has keyboard focus, and leans toward a mouse over it (hover keeps
// its size: the rim light turning to the cursor and the lean are enough). A press sinks it back onto the control and squishes it there, never
// past the control's edge. The well, the colour in it and the control's edge
// follow the cap's outline, so it all moves as one. Whether it's checked is
// CSS's to show, under the glass: the jelly never carries the state.

// Room past the control for the swell, the squish's bulge and the shadow.
const MARGIN = 12;
const MAIN_BUTTON = 0;
// How far the cap swells past the control on keyboard focus, in px.
const LIFT = 1.5;

// Gelatin, small: a firm squish that stays within the control, and a soft wobble that settles in about
// half a second. It sleeps once it settles. The lean toward a mouse is a
// hint, 1px within 24px; most of hover is the rim light turning to the
// cursor.
const CAP_PARAMS: Partial<JellyParams> = {
  breathe: 0,
  pokeK: 360,
  pokeZ: 0.22,
  pokeWiden: 0.6,
  pokeFlatten: 0.1,
  surfK: 460,
  surfZ: 0.12,
  maxDisp: 3,
  hoverReach: 1,
  hoverRadius: 24,
  vertK: 420,
  vertZ: 0.34,
  settleK: 420,
  settleZ: 0.34,
};

export interface CapJellyRefs {
  readonly root: RefObject<HTMLButtonElement | null>;
  /** The well under the cap, clipped to its outline. */
  readonly well: RefObject<HTMLElement | null>;
  /** The control's edge, a path traced along the cap's outline. */
  readonly edge: RefObject<SVGPathElement | null>;
  readonly canvas: RefObject<HTMLCanvasElement | null>;
}

export interface CapJellyOptions {
  /** The cap's shape: its corner radius (none for a circle) and rounding. Its params are the cap's. */
  readonly body: Omit<BodyOptions, 'params'>;
}

type Handler<Event> = ((event: Event) => void) | undefined;
type Pointer = PointerEvent<HTMLButtonElement>;
type Key = KeyboardEvent<HTMLButtonElement>;
type Focus = FocusEvent<HTMLButtonElement>;

/** The consumer's own handlers, which run before the jelly's. */
export interface CapHandlers {
  readonly onPointerMove?: Handler<Pointer>;
  readonly onPointerDown?: Handler<Pointer>;
  readonly onPointerUp?: Handler<Pointer>;
  readonly onPointerLeave?: Handler<Pointer>;
  readonly onPointerCancel?: Handler<Pointer>;
  readonly onKeyDown?: Handler<Key>;
  readonly onKeyUp?: Handler<Key>;
  readonly onFocus?: Handler<Focus>;
  readonly onBlur?: Handler<Focus>;
}

/** The same handlers, with the cap's swell, lean and squish added. */
export interface ComposedCapHandlers {
  readonly onPointerMove: (event: Pointer) => void;
  readonly onPointerDown: (event: Pointer) => void;
  readonly onPointerUp: (event: Pointer) => void;
  readonly onPointerLeave: (event: Pointer) => void;
  readonly onPointerCancel: (event: Pointer) => void;
  readonly onKeyDown: (event: Key) => void;
  readonly onKeyUp: (event: Key) => void;
  readonly onFocus: (event: Focus) => void;
  readonly onBlur: (event: Focus) => void;
}

// Disabled or read-only: a press changes nothing, so the jelly doesn't answer it.
function isInert(root: HTMLElement): boolean {
  return root.dataset.disabled !== undefined || root.dataset.readonly !== undefined;
}

// The control's padding box, grown by `by` px on every side.
function capRect(root: HTMLElement, by: number): Rect {
  return { left: -by, top: -by, right: root.clientWidth + by, bottom: root.clientHeight + by };
}

interface Lift {
  /** The control has keyboard focus. */
  focused: boolean;
  /** The control is held down: the cap sinks back onto it. */
  pressed: boolean;
}

// Each control's focus and press, kept off React's render path.
const lifts = new WeakMap<HTMLElement, Lift>();

function liftOf(root: HTMLElement): Lift {
  let lift = lifts.get(root);
  if (lift === undefined) {
    lift = { focused: false, pressed: false };
    lifts.set(root, lift);
  }
  return lift;
}

interface CapState {
  readonly jellyRef: RefObject<Jelly | null>;
}

function lifted(root: HTMLElement): boolean {
  const { focused, pressed } = liftOf(root);
  return focused && !pressed && !isInert(root);
}

// The first layout and every resize: straight onto the control, swollen if
// it has keyboard focus.
function layoutCap(jelly: Jelly, root: HTMLElement): void {
  jelly.body.place(capRect(root, lifted(root) ? LIFT : 0));
}

// Swells or settles back, after a change in focus or press.
function relift(state: CapState, root: HTMLElement): void {
  const jelly = state.jellyRef.current;
  if (jelly === null) {
    return;
  }
  const target = capRect(root, lifted(root) ? LIFT : 0);
  const { rest } = jelly.body;
  if (rest === null || rest.left !== target.left || rest.right !== target.right) {
    jelly.body.morphTo(target);
    jelly.surface.wake();
  }
}

// A press sinks the cap back onto the control and squishes it there, so it
// never bulges past the control's edge.
function squish(state: CapState, root: HTMLElement): void {
  const jelly = state.jellyRef.current;
  if (jelly !== null && !isInert(root)) {
    liftOf(root).pressed = true;
    relift(state, root);
    jelly.body.pressInPlace();
    jelly.surface.wake();
  }
}

function letGo(state: CapState, root: HTMLElement): void {
  const jelly = state.jellyRef.current;
  liftOf(root).pressed = false;
  if (jelly !== null) {
    jelly.body.release(null);
    relift(state, root);
    jelly.surface.wake();
  }
}

// The surface leans toward a nearby mouse. Touch and pen have no hover.
function lean(state: CapState, event: Pointer): void {
  const jelly = state.jellyRef.current;
  const root = event.currentTarget;
  if (jelly === null || event.pointerType !== 'mouse' || isInert(root)) {
    return;
  }
  const box = root.getBoundingClientRect();
  // The body measures from the padding box, inside the border.
  jelly.body.setPointer({ x: event.clientX - box.left - root.clientLeft, y: event.clientY - box.top - root.clientTop });
  jelly.surface.wake();
}

function unhover(state: CapState): void {
  const jelly = state.jellyRef.current;
  if (jelly !== null) {
    jelly.body.setPointer(null);
    jelly.surface.wake();
  }
}

// Only keyboard focus swells it, as only keyboard focus shows a ring.
function focus(state: CapState, root: HTMLElement, on: boolean): void {
  liftOf(root).focused = on && root.matches(':focus-visible');
  relift(state, root);
}

function isPressKey(event: Key): boolean {
  return event.key === ' ';
}

type FocusHandlers = Pick<ComposedCapHandlers, 'onFocus' | 'onBlur'>;

function composeFocus(handlers: CapHandlers, state: CapState): FocusHandlers {
  return {
    onFocus: (event) => {
      handlers.onFocus?.(event);
      focus(state, event.currentTarget, true);
    },
    onBlur: (event) => {
      handlers.onBlur?.(event);
      letGo(state, event.currentTarget);
      focus(state, event.currentTarget, false);
    },
  };
}

function compose(handlers: CapHandlers, jellyRef: RefObject<Jelly | null>): ComposedCapHandlers {
  const state: CapState = { jellyRef };
  const release =
    <Event extends Pointer | Key | Focus>(handler: Handler<Event>) =>
    (event: Event): void => {
      handler?.(event);
      letGo(state, event.currentTarget);
    };
  return {
    onPointerMove: (event) => {
      handlers.onPointerMove?.(event);
      lean(state, event);
    },
    onPointerDown: (event) => {
      handlers.onPointerDown?.(event);
      if (event.button === MAIN_BUTTON) {
        squish(state, event.currentTarget);
      }
    },
    onPointerUp: release(handlers.onPointerUp),
    onPointerLeave: (event) => {
      release(handlers.onPointerLeave)(event);
      unhover(state);
    },
    onPointerCancel: release(handlers.onPointerCancel),
    // Space checks it; the cap squishes while the key is held.
    onKeyDown: (event) => {
      handlers.onKeyDown?.(event);
      if (isPressKey(event) && !event.repeat) {
        squish(state, event.currentTarget);
      }
    },
    onKeyUp: (event) => {
      handlers.onKeyUp?.(event);
      if (isPressKey(event)) {
        letGo(state, event.currentTarget);
      }
    },
    ...composeFocus(handlers, state),
  };
}

/**
 * Puts a cap of jelly glass on a small control. It answers hover, keyboard
 * focus and presses, and never reads or changes whether the control is
 * checked: CSS shows that under the glass. Pass stable `options`.
 */
export function useCapJelly(refs: CapJellyRefs, options: CapJellyOptions, handlers: CapHandlers): ComposedCapHandlers {
  const jellyRef = useJelly(refs.root, refs.canvas, {
    material: 'frost',
    margin: MARGIN,
    body: { ...options.body, params: CAP_PARAMS },
    onLayout: (jelly, root) => {
      layoutCap(jelly, root);
    },
    onDraw: (jelly) => {
      followCap(refs.well.current, refs.edge.current, jelly);
    },
  });
  return compose(handlers, jellyRef);
}
