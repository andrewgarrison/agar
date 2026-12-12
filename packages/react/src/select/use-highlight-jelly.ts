import type { JellyParams, Rect } from '@agar/core';
import type { PointerEvent, RefObject } from 'react';
import { useEffect } from 'react';

import { noop } from '#internal/noop';
import { rectOf } from '#internal/rect';
import type { Jelly } from '#internal/use-jelly';
import { useJelly } from '#internal/use-jelly';

// Room past the list for the jelly's wobble. The list clips the canvas to
// its own box, so this stays inside the list's padding.
const MARGIN = 6;
const MAIN_BUTTON = 0;
const HIGHLIGHTED = '[role="option"][data-highlighted]';
// Opacity per second: it appears quickly on the first option the pointer or
// keyboard reaches, and fades as quickly when nothing is highlighted.
const FADE_IN = 18;
const FADE_OUT = 14;
// Below this opacity it has faded away, and the next option it goes to, it
// appears on rather than springing to.
const SHOWING = 0.2;

// The tab indicator's jelly, a little livelier between options, with no hover
// lean (the pointer is what moves it) and no idle breathing, so it sleeps
// once it settles.
const HIGHLIGHT_PARAMS: Partial<JellyParams> = { breathe: 0, hoverReach: 0, vertK: 260, vertZ: 0.5 };

export interface HighlightJellyRefs {
  /** The list's own box: it holds the options, and the canvas behind them. */
  readonly list: RefObject<HTMLDivElement | null>;
  readonly canvas: RefObject<HTMLCanvasElement | null>;
}

/** The pointer handlers the list takes for the jelly's squish. */
export interface HighlightHandlers {
  readonly onPointerDown: (event: PointerEvent<HTMLDivElement>) => void;
  readonly onPointerUp: () => void;
  readonly onPointerLeave: () => void;
  readonly onPointerCancel: () => void;
}

// The highlighted option's box, in the list's padding box. Null when nothing
// is highlighted. Options are positioned, and groups aren't, so the list is
// every option's offsetParent.
function highlightedRect(list: HTMLElement): Rect | null {
  const option = list.querySelector<HTMLElement>(HIGHLIGHTED);
  return option === null || option.offsetParent !== list ? null : rectOf(option);
}

// Appears on an option, when it wasn't showing.
function appear(jelly: Jelly, rect: Rect): void {
  jelly.body.place(rect);
  jelly.body.opacity = 0;
  jelly.body.fadeTo(1, FADE_IN);
}

// Morphs to an option from the last one. A morph keeps a press's squish, so
// let go of it first.
function move(jelly: Jelly, rect: Rect): void {
  jelly.body.release(null);
  jelly.body.morphTo(rect);
  jelly.body.fadeTo(1, FADE_IN);
}

// Fades where it is, when nothing is highlighted.
function fade(jelly: Jelly): void {
  jelly.body.release(null);
  jelly.body.fadeTo(0, FADE_OUT);
}

// Whether the jelly is showing on an option: placed, and not yet faded
// away. UI SDK can clear one option's highlight and set the next in separate
// tasks; still showing in between, the jelly springs across rather than
// fading out and appearing again.
function isShowing(jelly: Jelly): boolean {
  return jelly.body.rest !== null && jelly.body.opacity > SHOWING;
}

function follow(jelly: Jelly, list: HTMLElement): void {
  const rect = highlightedRect(list);
  if (rect === null) {
    fade(jelly);
  } else if (isShowing(jelly)) {
    move(jelly, rect);
  } else {
    appear(jelly, rect);
  }
  jelly.surface.wake();
}

function observeHighlight(list: HTMLElement, onChange: () => void): () => void {
  const observer = new MutationObserver(onChange);
  observer.observe(list, { subtree: true, attributes: true, attributeFilter: ['data-highlighted'] });
  return (): void => {
    observer.disconnect();
  };
}

// UI SDK owns the highlight. When it moves, so does the jelly.
function useFollowHighlight(refs: HighlightJellyRefs, jellyRef: RefObject<Jelly | null>): void {
  useEffect(() => {
    const list = refs.list.current;
    return list === null
      ? noop
      : observeHighlight(list, () => {
          const jelly = jellyRef.current;
          if (jelly !== null) {
            follow(jelly, list);
          }
        });
  }, [refs, jellyRef]);
}

function squish(jellyRef: RefObject<Jelly | null>, event: PointerEvent<HTMLDivElement>): void {
  const jelly = jellyRef.current;
  const option = event.target instanceof Element ? event.target.closest<HTMLElement>('[role="option"]') : null;
  if (jelly === null || option === null || option.dataset.disabled !== undefined || event.button !== MAIN_BUTTON) {
    return;
  }
  jelly.body.pressInPlace();
  jelly.surface.wake();
}

function letGo(jellyRef: RefObject<Jelly | null>): void {
  jellyRef.current?.body.release(null);
  jellyRef.current?.surface.wake();
}

/**
 * Drives a tint jelly from UI SDK's highlighted option: it appears on the
 * first option highlighted, morphs from option to option, squishes when one
 * is pressed, and fades when nothing is highlighted. It only reads that
 * state: it never highlights or selects anything.
 */
export function useHighlightJelly(refs: HighlightJellyRefs): HighlightHandlers {
  const jellyRef = useJelly(refs.list, refs.canvas, {
    material: 'tint',
    margin: MARGIN,
    body: { params: HIGHLIGHT_PARAMS },
    // Options can change size (fonts, content): keep the jelly on the
    // highlighted one, without a spring.
    onLayout: (jelly, list) => {
      const rect = highlightedRect(list);
      if (rect !== null && isShowing(jelly)) {
        jelly.body.place(rect);
      }
    },
  });
  useFollowHighlight(refs, jellyRef);
  return {
    onPointerDown: (event) => {
      squish(jellyRef, event);
    },
    onPointerUp: () => {
      letGo(jellyRef);
    },
    onPointerLeave: () => {
      letGo(jellyRef);
    },
    onPointerCancel: () => {
      letGo(jellyRef);
    },
  };
}
