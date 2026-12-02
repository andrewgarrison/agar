import type { ComposedFillHandlers, FillHandlers, FillJellyOptions, FillJellyRefs } from '#internal/use-fill-jelly';
import { useFillJelly } from '#internal/use-fill-jelly';

// Full while checked or indeterminate. The jelly's corner radius matches the
// box's default 5px, and it rounds the ring out by 4px: the default rounding
// (10px) can't draw anything smaller than a 21px circle, so a 20px box would
// come out round.
const CHECKBOX: FillJellyOptions = {
  fullWhen: ['data-checked', 'data-indeterminate'],
  body: { radius: 5, round: 4 },
};

/**
 * Drives a grape jelly fill from UI SDK's checkbox state. It only reads that
 * state: it never checks anything.
 */
export function useCheckboxJelly(refs: FillJellyRefs, handlers: FillHandlers): ComposedFillHandlers {
  return useFillJelly(refs, CHECKBOX, handlers);
}
