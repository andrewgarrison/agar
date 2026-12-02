import type { ComposedFillHandlers, FillHandlers, FillJellyOptions, FillJellyRefs } from '#internal/use-fill-jelly';
import { useFillJelly } from '#internal/use-fill-jelly';

// Full while checked. No corner radius, so the jelly is a circle, rounded out
// by 4px like the checkbox's, so its drop starts as small.
const RADIO: FillJellyOptions = {
  fullWhen: ['data-checked'],
  body: { round: 4 },
};

/**
 * Drives a grape jelly fill from UI SDK's radio state. It only reads that
 * state: it never checks anything. When the group's choice moves, the old
 * radio's jelly shrinks away as the new one's pops in.
 */
export function useRadioJelly(refs: FillJellyRefs, handlers: FillHandlers): ComposedFillHandlers {
  return useFillJelly(refs, RADIO, handlers);
}
