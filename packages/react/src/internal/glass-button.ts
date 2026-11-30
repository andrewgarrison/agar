import type { Ref, RefCallback } from 'react';

import { useMergedRef } from '#internal/refs';
import type { ButtonHandlers, ButtonJellyRefs, ComposedButtonHandlers } from '#internal/use-button-jelly';
import { useButtonJelly } from '#internal/use-button-jelly';
import { useSwap } from '#internal/use-swap';

export interface GlassButton {
  /** The root's ref: the component's own and the consumer's. */
  readonly ref: RefCallback<HTMLButtonElement>;
  /** The consumer's handlers, with the jelly's squish and hover added. */
  readonly handlers: ComposedButtonHandlers;
}

/**
 * Agar's button look, for any UI SDK part that renders a `<button>`: jelly
 * glass behind the label that squishes when pressed. The root takes the
 * `agar-button` class and holds, in order, `<span className="agar-button-glass">`
 * (the `glass` ref), `<canvas className="agar-jelly-canvas">` (the `canvas`
 * ref), both `aria-hidden`, then `<span className="agar-button-label">`.
 */
export function useGlassButton(
  refs: ButtonJellyRefs,
  outerRef: Ref<HTMLButtonElement> | undefined,
  handlers: ButtonHandlers,
): GlassButton {
  const composed = useButtonJelly(refs, handlers);
  useSwap(refs.root);
  const ref = useMergedRef(refs.root, outerRef);
  return { ref, handlers: composed };
}
