import type { CapHandlers, CapJellyOptions, CapJellyRefs, ComposedCapHandlers } from '#internal/use-cap-jelly';
import { useCapJelly } from '#internal/use-cap-jelly';

// The cap's corner radius matches the box's default 7px, and it rounds the
// ring out by 4px: the default rounding (10px) can't draw anything smaller
// than a 21px circle, so a 22px box would come out round.
const CHECKBOX: CapJellyOptions = {
  body: { radius: 7, round: 4 },
};

/**
 * Puts a cap of jelly glass on a checkbox. It never reads or changes whether
 * the box is checked.
 */
export function useCheckboxJelly(refs: CapJellyRefs, handlers: CapHandlers): ComposedCapHandlers {
  return useCapJelly(refs, CHECKBOX, handlers);
}
